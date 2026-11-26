import { useState } from "react";
import { Cloud, CloudCheck, CloudOff, KeyRound, LogOut, RefreshCw } from "lucide-react";
import { Card, CardTitle, Chip } from "../../components/ui";
import { sendReset, setNewPassword, signIn, signOut, signUp, syncConfigured, syncNow, useSync, viError, type SyncStatus } from "../../lib/sync";
import { toast } from "../../store/toast";

export const SYNC_LABEL: Record<SyncStatus, string> = {
  off: "Chưa bật đồng bộ", "signed-out": "Chưa đăng nhập", syncing: "Đang đồng bộ…", synced: "Đã đồng bộ", offline: "Mất mạng – sẽ đồng bộ khi có mạng", error: "Lỗi đồng bộ",
};

export function SyncIcon({ size = 22 }: { size?: number }) {
  const status = useSync(s => s.status);
  if (status === "syncing") return <RefreshCw size={size} className="animate-spin" />;
  if (status === "synced") return <CloudCheck size={size} />;
  if (status === "offline" || status === "error") return <CloudOff size={size} />;
  return <Cloud size={size} />;
}

export function SyncCard() {
  const { status, email, lastSync, error, recovery } = useSync();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [em, setEm] = useState(""), [pw, setPw] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState<string | null>(null);
  const run = async (fn: () => Promise<void>) => { setBusy(true); setMsg(null); try { await fn(); } catch (e) { setMsg(viError(e)); } finally { setBusy(false); } };

  return (
    <Card stack className="max-w-3xl mb-10">
      <CardTitle icon={<SyncIcon size={26} />} count={<span className="text-sm">{SYNC_LABEL[status]}</span>}>Đồng bộ giữa các thiết bị</CardTitle>

      {!syncConfigured && (
        <div className="mt-3 text-[15px]">
          <p>Đang lưu <b>chỉ trong trình duyệt này</b>. Bật đồng bộ (miễn phí) để học tiếp trên máy khác và điện thoại:</p>
          <ol className="pl-5 list-decimal space-y-1">
            <li>Tạo tài khoản và project tại <a href="https://supabase.com" target="_blank" rel="noopener">supabase.com</a> (gói Free).</li>
            <li>Vào <b>SQL Editor</b>, dán nội dung file <code>supabase/schema.sql</code> rồi bấm Run.</li>
            <li>Chép file <code>.env.example</code> thành <code>.env.local</code>, điền <b>Project URL</b> và <b>anon/publishable key</b> (Project Settings → API).</li>
            <li>Vào <b>Authentication → URL Configuration</b>, đặt Site URL là <code>http://localhost:8765</code>.</li>
            <li>Tắt app rồi mở lại <code>start.bat</code>.</li>
          </ol>
        </div>
      )}

      {syncConfigured && recovery && (
        <form className="flex flex-wrap gap-2 mt-4" onSubmit={e => { e.preventDefault(); run(async () => { await setNewPassword(pw); setPw(""); toast("Đã đổi mật khẩu"); }); }}>
          <span className="w-full font-semibold">Đặt mật khẩu mới</span>
          <input className="field flex-1" type="password" autoComplete="new-password" minLength={6} placeholder="Mật khẩu mới" value={pw} onChange={e => setPw(e.target.value)} />
          <button className="btn btn-primary" disabled={busy}><KeyRound size={16} />Lưu mật khẩu</button>
        </form>
      )}

      {syncConfigured && email && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Chip>☁ {email}</Chip>
          {lastSync && <span className="muted text-sm">Lần cuối: {new Date(lastSync).toLocaleTimeString("vi-VN")}</span>}
          <button className="btn btn-sm" disabled={status === "syncing"} onClick={() => syncNow()}><RefreshCw size={14} />Đồng bộ ngay</button>
          <button className="btn btn-sm" onClick={() => run(async () => { await signOut(); toast("Đã đăng xuất – dữ liệu vẫn còn trên máy này"); })}><LogOut size={14} />Đăng xuất</button>
          {error && <p className="w-full text-rose text-sm m-0">{viError(error)}</p>}
          <p className="w-full muted text-sm m-0">Tiến độ tự đồng bộ sau mỗi thay đổi. Học khi mất mạng vẫn được, có mạng lại sẽ tự gộp.</p>
        </div>
      )}

      {syncConfigured && !email && (
        <form className="mt-4 flex flex-col gap-3 max-w-md" onSubmit={e => {
          e.preventDefault();
          run(async () => {
            if (mode === "up") { const r = await signUp(em.trim(), pw); setMsg(r.needsConfirm ? "Đã gửi email xác nhận. Mở hộp thư, bấm link rồi quay lại đăng nhập." : null); }
            else await signIn(em.trim(), pw);
            setPw("");
          });
        }}>
          <div className="flex gap-2">
            <button type="button" className={`btn btn-sm ${mode === "in" ? "btn-primary" : ""}`} onClick={() => setMode("in")} aria-pressed={mode === "in"}>Đăng nhập</button>
            <button type="button" className={`btn btn-sm ${mode === "up" ? "btn-primary" : ""}`} onClick={() => setMode("up")} aria-pressed={mode === "up"}>Tạo tài khoản</button>
          </div>
          <input className="field" type="email" required autoComplete="email" placeholder="Email" value={em} onChange={e => setEm(e.target.value)} />
          <input className="field" type="password" required minLength={6} autoComplete={mode === "up" ? "new-password" : "current-password"} placeholder="Mật khẩu (ít nhất 6 ký tự)" value={pw} onChange={e => setPw(e.target.value)} />
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn btn-primary" disabled={busy}>{busy ? "Đang xử lý…" : mode === "up" ? "Tạo tài khoản" : "Đăng nhập & đồng bộ"}</button>
            {mode === "in" && <button type="button" className="btn btn-sm" disabled={busy || !em}
              onClick={() => run(async () => { await sendReset(em.trim()); setMsg("Đã gửi email đặt lại mật khẩu."); })}>Quên mật khẩu?</button>}
          </div>
          {msg && <p className="m-0 text-[15px]">{msg}</p>}
          <p className="muted text-sm m-0">Lần đầu đăng nhập trên máy này, tiến độ đang có trên máy sẽ được <b>gộp</b> với bản trên mây, không bị ghi đè.</p>
        </form>
      )}
    </Card>
  );
}
