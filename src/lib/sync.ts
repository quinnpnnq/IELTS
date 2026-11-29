// Đồng bộ tiến độ qua Supabase (tuỳ chọn). Máy vẫn lưu localStorage như cũ -> dùng được khi mất mạng.
//  • Kéo về khi mở app, khi quay lại tab, khi có mạng lại, và mỗi 60 giây.
//  • Đẩy lên 2 giây sau mỗi thay đổi.
//  • Chống ghi đè: chỉ cập nhật nếu bản trên mây chưa bị máy khác sửa (so updated_at); nếu đã bị sửa thì gộp (mergeData) rồi ghi lại.
import { create } from "zustand";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { EMPTY, snapshot, useStore } from "../store/store";
import { mergeData } from "../domain/merge";
import type { ProgressData } from "../domain/types";

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const syncConfigured = !!(URL && KEY);

export type SyncStatus = "off" | "signed-out" | "syncing" | "synced" | "offline" | "error";
interface SyncState { status: SyncStatus; email: string | null; lastSync: number | null; error: string | null; recovery: boolean }
export const useSync = create<SyncState>(() => ({ status: syncConfigured ? "signed-out" : "off", email: null, lastSync: null, error: null, recovery: false }));
const setSync = (p: Partial<SyncState>) => useSync.setState(p);

// ---------- client (nạp lười để không làm nặng lúc mở app) ----------
let client: SupabaseClient | null = null;
async function sb() {
  if (!client) {
    const { createClient } = await import("@supabase/supabase-js");
    client = createClient(URL!, KEY!, { auth: { persistSession: true, autoRefreshToken: true, flowType: "pkce", storageKey: "ielts_auth" } });
  }
  return client;
}

/** Dùng chung cho kho tài liệu (lib/cloudMaterials.ts) */
export const supabaseClient = () => (syncConfigured ? sb() : Promise.resolve(null));
export const currentUserId = () => userId;
/** Chờ app biết đã đăng nhập hay chưa (tối đa 5 giây) trước khi tìm tài liệu trên mây */
let markAuthReady: () => void = () => {};
const authReadyP = new Promise<void>(r => { markAuthReady = r; });
export const whenAuthReady = () => (syncConfigured ? Promise.race([authReadyP, new Promise<void>(r => setTimeout(r, 5000))]) : Promise.resolve());

// ---------- trạng thái đồng bộ của máy này ----------
interface Meta { userId: string | null; remoteAt: string | null; dirty: boolean }
const META_KEY = "ielts_sync_meta";
const readMeta = (): Meta => { try { return { userId: null, remoteAt: null, dirty: false, ...JSON.parse(localStorage.getItem(META_KEY) ?? "{}") }; } catch { return { userId: null, remoteAt: null, dirty: false }; } };
const writeMeta = (m: Meta) => localStorage.setItem(META_KEY, JSON.stringify(m));

let userId: string | null = null;
let applying = false;
let changeSeq = 0;
let pushTimer: ReturnType<typeof setTimeout> | undefined;
let running: Promise<void> | null = null;

const normalize = (d: unknown): ProgressData => ({ ...EMPTY, ...(d as Partial<ProgressData>) });
const hasProgress = (d: ProgressData) => !!d.startDate || Object.keys(d.done).length > 0 || Object.keys(d.cards).length > 0 || d.essays.length > 0;
function apply(d: ProgressData) { applying = true; try { useStore.getState().replaceAll(d); } finally { applying = false; } }

/** Một lượt đồng bộ (luôn chạy tuần tự) */
export function syncNow(): Promise<void> {
  if (!syncConfigured || !userId) return Promise.resolve();
  if (running) return running;
  running = runSync().finally(() => { running = null; });
  return running;
}

async function runSync(attempt = 0): Promise<void> {
  if (!navigator.onLine) { setSync({ status: "offline" }); return; }
  setSync({ status: "syncing", error: null });
  try {
    const c = await sb(), uid = userId!;
    const { data: row, error } = await c.from("progress").select("data, updated_at").eq("user_id", uid).maybeSingle();
    if (error) throw error;
    const meta = readMeta();
    const local = snapshot(useStore.getState());

    if (!row) {
      await write(c, uid, local, null);
    } else if (row.updated_at !== meta.remoteAt) {
      // máy khác đã cập nhật
      if (!meta.dirty) { apply(normalize(row.data)); writeMeta({ userId: uid, remoteAt: row.updated_at, dirty: false }); }
      else { const merged = mergeData(local, normalize(row.data)); apply(merged); if (!(await write(c, uid, merged, row.updated_at)) && attempt < 3) return runSync(attempt + 1); }
    } else if (meta.dirty) {
      if (!(await write(c, uid, local, meta.remoteAt)) && attempt < 3) return runSync(attempt + 1);
    }
    setSync({ status: "synced", lastSync: Date.now() });
  } catch (e) {
    setSync({ status: navigator.onLine ? "error" : "offline", error: (e as Error).message ?? String(e) });
  }
}

/** Ghi lên mây. expectAt = updated_at mà máy này biết; trả false nếu bị máy khác ghi trước. */
async function write(c: SupabaseClient, uid: string, data: ProgressData, expectAt: string | null): Promise<boolean> {
  const seq = changeSeq, now = new Date().toISOString();
  const q = expectAt == null
    ? c.from("progress").upsert({ user_id: uid, data, updated_at: now }, { onConflict: "user_id" }).select("updated_at")
    : c.from("progress").update({ data, updated_at: now }).eq("user_id", uid).eq("updated_at", expectAt).select("updated_at");
  const { data: rows, error } = await q;
  if (error) throw error;
  if (!rows?.length) { writeMeta({ ...readMeta(), userId: uid, dirty: true }); return false; }
  writeMeta({ userId: uid, remoteAt: rows[0].updated_at as string, dirty: seq !== changeSeq });
  return true;
}

function onSession(session: Session | null) {
  markAuthReady();
  if (!session) { userId = null; setSync({ status: "signed-out", email: null }); return; }
  userId = session.user.id;
  setSync({ email: session.user.email ?? null });
  const meta = readMeta();
  // Lần đầu đăng nhập trên máy này: nếu máy đã có tiến độ thì gộp với bản trên mây, không ghi đè
  if (meta.userId !== userId) writeMeta({ userId, remoteAt: null, dirty: hasProgress(snapshot(useStore.getState())) });
  syncNow();
}

let started = false;
export async function initSync() {
  if (!syncConfigured || started) return;
  started = true;
  const c = await sb();
  c.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") setSync({ recovery: true });
    // không gọi Supabase trực tiếp trong callback (khuyến nghị của supabase-js)
    setTimeout(() => onSession(session), 0);
  });
  useStore.subscribe(() => {
    if (applying) return;
    changeSeq++;
    // ghi nhận cả thay đổi lúc đang đăng xuất, để lần đăng nhập sau gộp chứ không bị bản trên mây đè mất
    const m = readMeta(); if (!m.dirty) writeMeta({ ...m, dirty: true });
    if (userId) { clearTimeout(pushTimer); pushTimer = setTimeout(syncNow, 2000); }
  });
  addEventListener("online", () => syncNow());
  addEventListener("offline", () => setSync({ status: "offline" }));
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && syncNow());
  setInterval(() => document.visibilityState === "visible" && syncNow(), 60_000);
}

// ---------- tài khoản ----------
const redirectTo = () => location.origin + location.pathname;
export async function signUp(email: string, password: string) {
  const { data, error } = await (await sb()).auth.signUp({ email, password, options: { emailRedirectTo: redirectTo() } });
  if (error) throw error;
  return { needsConfirm: !data.session };
}
export async function signIn(email: string, password: string) {
  const { error } = await (await sb()).auth.signInWithPassword({ email, password });
  if (error) throw error;
}
export async function signOut() {
  await syncNow();
  await (await sb()).auth.signOut();
}
export async function sendReset(email: string) {
  const { error } = await (await sb()).auth.resetPasswordForEmail(email, { redirectTo: redirectTo() });
  if (error) throw error;
}
export async function setNewPassword(password: string) {
  const { error } = await (await sb()).auth.updateUser({ password });
  if (error) throw error;
  setSync({ recovery: false });
}

/** Đổi thông báo lỗi Supabase sang tiếng Việt dễ hiểu */
export function viError(e: unknown): string {
  const m = (e as Error)?.message ?? String(e);
  if (/invalid login credentials/i.test(m)) return "Sai email hoặc mật khẩu.";
  if (/email not confirmed/i.test(m)) return "Email chưa xác nhận – mở hộp thư và bấm link xác nhận.";
  if (/already registered|already been registered/i.test(m)) return "Email này đã có tài khoản – hãy đăng nhập.";
  if (/password should be at least|weak password/i.test(m)) return "Mật khẩu quá ngắn (ít nhất 6 ký tự).";
  if (/rate limit/i.test(m)) return "Gửi email quá nhiều lần, đợi một lúc rồi thử lại.";
  if (/failed to fetch|network/i.test(m)) return "Không kết nối được Supabase. Kiểm tra mạng.";
  if (/relation .*progress.* does not exist/i.test(m)) return "Chưa tạo bảng: chạy file supabase/schema.sql trong SQL Editor.";
  return m;
}
