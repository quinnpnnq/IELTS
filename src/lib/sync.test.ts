// Kiểm tra logic đồng bộ với một "Supabase giả" trong bộ nhớ (không cần mạng).
import { beforeEach, describe, expect, it, vi } from "vitest";

// ---- môi trường trình duyệt tối thiểu ----
class MemStorage { m = new Map<string, string>(); getItem(k: string) { return this.m.get(k) ?? null; } setItem(k: string, v: string) { this.m.set(k, v); } removeItem(k: string) { this.m.delete(k); } }
Object.assign(globalThis, {
  localStorage: new MemStorage(), addEventListener: () => {},
  document: { visibilityState: "hidden", addEventListener: () => {} },
});
Object.defineProperty(globalThis, "navigator", { value: { onLine: true }, configurable: true });

// ---- Supabase giả: 1 bảng progress ----
type Row = { user_id: string; data: unknown; updated_at: string };
const db = { row: null as Row | null, clock: 0 };
const ts = () => new Date(Date.UTC(2026, 10, 26, 0, 0, ++db.clock)).toISOString();
let authCb: ((e: string, s: unknown) => void) | null = null;
function table() {
  const f: Record<string, unknown> = {}; let op = "select", payload: Partial<Row> = {};
  const q = {
    select: () => q, eq: (k: string, v: unknown) => { f[k] = v; return q; },
    upsert: (p: Row) => { op = "upsert"; payload = p; return q; },
    update: (p: Partial<Row>) => { op = "update"; payload = p; return q; },
    maybeSingle: async () => ({ data: db.row && db.row.user_id === f.user_id ? structuredClone(db.row) : null, error: null }),
    then: (res: (v: unknown) => void) => {
      if (op === "upsert") { db.row = { ...(payload as Row), updated_at: ts() }; return res({ data: [{ updated_at: db.row.updated_at }], error: null }); }
      const hit = db.row && db.row.user_id === f.user_id && db.row.updated_at === f.updated_at;
      if (hit) { db.row = { ...db.row!, ...payload, updated_at: ts() }; return res({ data: [{ updated_at: db.row.updated_at }], error: null }); }
      return res({ data: [], error: null });
    },
  };
  return q;
}
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({ from: () => table(), auth: { onAuthStateChange: (cb: typeof authCb) => { authCb = cb; } } }),
}));
vi.stubEnv("VITE_SUPABASE_URL", "https://fake.supabase.co");
vi.stubEnv("VITE_SUPABASE_ANON_KEY", "fake");

const flush = () => new Promise(r => setTimeout(r, 20));
const user = { user: { id: "u1", email: "a@b.c" } };

describe("đồng bộ Supabase", () => {
  beforeEach(() => { db.row = null; (globalThis.localStorage as unknown as MemStorage).m.clear(); vi.resetModules(); });

  async function boot() {
    const store = await import("../store/store");
    const sync = await import("./sync");
    await sync.initSync();
    return { store, sync };
  }

  it("lần đầu đăng nhập: đẩy tiến độ trong máy lên mây", async () => {
    const { store, sync } = await boot();
    store.useStore.getState().start("2026-11-25");
    store.useStore.getState().setDone("0-0", true);
    authCb!("SIGNED_IN", user); await flush(); await sync.syncNow();
    expect((db.row!.data as { done: object }).done).toEqual({ "0-0": true });
    expect(sync.useSync.getState().status).toBe("synced");
  });

  it("máy mới chưa có gì: lấy tiến độ từ mây về", async () => {
    db.row = { user_id: "u1", data: { startDate: "2026-11-20", done: { "3-1": true } }, updated_at: ts() };
    const { store } = await boot();
    authCb!("SIGNED_IN", user); await flush(); await flush();
    expect(store.useStore.getState().startDate).toBe("2026-11-20");
    expect(store.useStore.getState().done).toEqual({ "3-1": true });
  });

  it("hai máy cùng sửa: gộp, không mất việc nào", async () => {
    const { store, sync } = await boot();
    authCb!("SIGNED_IN", user); await flush(); await sync.syncNow();
    // máy khác ghi thêm việc 0-1
    db.row = { ...db.row!, data: { ...(db.row!.data as object), done: { "0-1": true } }, updated_at: ts() };
    // máy này (chưa biết) làm việc 0-2
    store.useStore.getState().setDone("0-2", true);
    await sync.syncNow();
    expect((db.row!.data as { done: object }).done).toEqual({ "0-1": true, "0-2": true });
    expect(store.useStore.getState().done).toEqual({ "0-1": true, "0-2": true });
  });

  it("chỉ máy khác sửa: nhận bản mới, kể cả việc đã bỏ tích", async () => {
    const { store, sync } = await boot();
    store.useStore.getState().setDone("0-0", true);
    authCb!("SIGNED_IN", user); await flush(); await sync.syncNow();
    db.row = { ...db.row!, data: { ...(db.row!.data as object), done: {} }, updated_at: ts() };
    await sync.syncNow();
    expect(store.useStore.getState().done).toEqual({});
  });
});
