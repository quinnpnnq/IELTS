import { useEffect, useState } from "react";
import { CheckCircle2, CircleDashed, CloudUpload, FolderOpen, Trash2, Upload } from "lucide-react";
import { Bar, Card, CardTitle, Chip } from "../../components/ui";
import { HeroFox } from "../../components/Art";
import { lessonRef, lessonsBy } from "../../domain/lessons";
import { bookKey, fileStore } from "../../lib/files";
import { loadManifest, type Manifest } from "../../lib/materials";
import { loadCloudManifest, type CloudManifest } from "../../lib/cloudMaterials";
import { deleteCloudMaterials, uploadLocalMaterials, type UploadProgress } from "../../lib/cloudUpload";
import { syncConfigured, useSync, viError } from "../../lib/sync";
import { href } from "../../lib/router";
import { toast } from "../../store/toast";

const BOOKS = [{ n: 17, role: "Sách học chính" }, { n: 18, role: "Sách học chính + 16 file nghe" }, { n: 16, role: "Thi thử (tuần 4, 8)" }, { n: 19, role: "Thi thử (tuần 9–12)" }];
const MB = (b: number) => `${(b / 1048576).toFixed(0)} MB`;

export function LibraryPage() {
  const email = useSync(s => s.email);
  const [m, setM] = useState<Manifest | null>(null);
  const [cloud, setCloud] = useState<CloudManifest | null | undefined>(undefined);
  const [uploaded, setUploaded] = useState<string[]>([]);
  const refresh = () => {
    loadManifest().then(setM);
    fileStore.keys().then(setUploaded).catch(() => setUploaded([]));
    setCloud(undefined); loadCloudManifest().then(setCloud).catch(() => setCloud(null));
  };
  useEffect(refresh, [email]);
  const cam18L = lessonsBy("L").filter(x => x.book === 18);
  const where = (local: boolean, inCloud: boolean, up: boolean) =>
    local ? "Có trong thư mục Tài liệu" : inCloud ? "Có trong kho riêng trên mây" : up ? "Đã nạp vào trình duyệt này" : null;

  return (
    <div className="page-enter">
      <section className="hero !min-h-[220px]">
        <div><div className="script">your library</div><h1 className="hero-title !text-[clamp(36px,4.4vw,60px)]">Thư viện tài liệu</h1>
          <p className="hero-sub">Sách và file nghe được mở tự động, đúng trang của từng bài – trên máy tính lẫn điện thoại ♡</p></div>
        <HeroFox mood="reading" />
      </section>

      <CloudCard local={m} cloud={cloud} onChange={refresh} />

      <Card stack className="mb-8">
        <CardTitle icon={<FolderOpen size={26} />}>Sách Cambridge</CardTitle>
        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          {BOOKS.map(b => {
            const status = where(!!m?.books[b.n], !!cloud?.books[b.n], uploaded.includes(bookKey(b.n)));
            return (
              <div key={b.n} className={`flex items-center gap-4 p-4 rounded-[22px] border ${status ? "bg-gradient-to-br from-[#EEF5E2] to-paper border-sage" : "bg-cream/70 border-matcha"}`}>
                <div className={`w-16 h-20 rounded-[6px_14px_14px_6px] grid place-items-center text-center font-display text-paper leading-tight shadow-[3px_4px_0_#B7CCA0] ${status ? "bg-gradient-to-br from-moss to-moss-deep" : "bg-gradient-to-br from-gold to-gold-deep"}`}>
                  <span className="text-xs">Cam<br /><b className="text-2xl">{b.n}</b></span></div>
                <div className="flex-1">
                  <div className="font-bold">{b.role}</div>
                  <div className="text-sm muted flex items-center gap-1">{status ? <><CheckCircle2 size={15} className="text-moss-deep" />{status}</> : <><CircleDashed size={15} />Chưa có</>}</div>
                  {!status && <label className="btn btn-sm mt-2"><Upload size={14} />Nạp PDF vào trình duyệt này
                    <input type="file" accept="application/pdf" hidden onChange={async e => { const f = e.target.files?.[0]; if (!f) return; toast("Đang lưu…"); await fileStore.put(bookKey(b.n), f); toast(`Đã lưu Cam ${b.n}`); refresh(); }} /></label>}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card stack>
        <CardTitle count={`${cam18L.filter(x => m?.audio[x.id] || cloud?.audio[x.id] || uploaded.includes(`audio-${x.id}`)).length}/${cam18L.length}`}>File nghe Cam 18</CardTitle>
        <div className="flex flex-wrap gap-2 mt-4">
          {cam18L.map(x => { const ok = !!m?.audio[x.id] || !!cloud?.audio[x.id] || uploaded.includes(`audio-${x.id}`);
            return <Chip key={x.id} gold={!ok}>{ok ? "✓" : "·"} {lessonRef(x.id).replace("Cam 18 · ", "")}</Chip>; })}
        </div>
      </Card>
    </div>
  );
}

/** Kho riêng trên Supabase: trạng thái + đẩy tài liệu từ máy tính lên */
function CloudCard({ local, cloud, onChange }: { local: Manifest | null; cloud: CloudManifest | null | undefined; onChange: () => void }) {
  const email = useSync(s => s.email);
  const [prog, setProg] = useState<UploadProgress | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const hasLocal = !!local && (Object.keys(local.books).length > 0 || Object.keys(local.audio).length > 0);
  const cloudSize = cloud ? [...Object.values(cloud.books).flat(), ...Object.values(cloud.audio)].reduce((a, x) => a + x.size, 0) : 0;
  const busy = !!prog && prog.done < prog.total;

  const upload = async () => {
    setErr(null);
    try { await uploadLocalMaterials(setProg); toast("Đã đẩy tài liệu lên kho riêng ✓"); onChange(); }
    catch (e) { setErr(viError(e)); setProg(null); onChange(); }
  };
  const remove = async () => {
    if (!confirm("Xoá toàn bộ sách và file nghe trong kho riêng trên mây? (File trong máy vẫn giữ nguyên)")) return;
    try { const n = await deleteCloudMaterials(); toast(`Đã xoá ${n} file trên mây`); onChange(); } catch (e) { setErr(viError(e)); }
  };

  return (
    <Card stack className="mb-8">
      <CardTitle icon={<CloudUpload size={26} />} count={cloud ? `${Object.keys(cloud.books).length} sách · ${Object.keys(cloud.audio).length} file nghe` : undefined}>
        Kho riêng trên mây
      </CardTitle>
      <p className="mt-2 text-[15px]">Đẩy sách và file nghe <b>một lần</b> từ máy tính, sau đó bản web và điện thoại tự mở được, không cần nạp lại.
        Kho là <b>riêng tư</b>: chỉ tài khoản của bạn đọc được, app mở file bằng link có hạn 1 giờ.</p>

      {!syncConfigured && <p className="muted">Chưa bật Supabase – xem hướng dẫn ở trang <a href={href("settings")}>Cài đặt</a>.</p>}
      {syncConfigured && !email && <p><a className="btn btn-primary btn-sm" href={href("settings")}>Đăng nhập để dùng kho riêng</a></p>}

      {syncConfigured && email && (
        <div className="flex flex-col gap-3 mt-2">
          {cloud === undefined && <span className="muted">Đang kiểm tra kho…</span>}
          {cloud && <div className="text-sm">✓ Đang có {MB(cloudSize)} trên mây · cập nhật {new Date(cloud.updatedAt).toLocaleString("vi-VN")}</div>}
          {cloud === null && <div className="text-sm muted">Kho trên mây đang trống.</div>}

          {hasLocal ? (
            <div className="flex flex-wrap items-center gap-3">
              <button className="btn btn-primary" disabled={busy} onClick={upload}><CloudUpload size={16} />{cloud ? "Đẩy lại / bổ sung" : "Đẩy tài liệu trong máy lên kho"}</button>
              <span className="muted text-sm">Khoảng 200 MB, chỉ làm một lần. File đã có trên mây sẽ được bỏ qua.</span>
            </div>
          ) : !cloud && (
            <p className="muted text-sm m-0">Việc đẩy lên phải làm trên máy tính có thư mục <b>Tài liệu</b>: mở app bằng <code>start.bat</code>, đăng nhập, vào trang này và bấm "Đẩy tài liệu".</p>
          )}
          {prog && (
            <div>
              <Bar value={prog.total ? prog.done / prog.total : 0} label="Tiến độ đẩy tài liệu" />
              <div className="text-sm mt-1">{prog.done}/{prog.total} · {prog.label}</div>
            </div>
          )}
          {err && <p className="text-rose text-sm m-0">{err}</p>}
          {cloud && <button className="btn btn-sm btn-danger self-start" disabled={busy} onClick={remove}><Trash2 size={14} />Xoá tài liệu trên mây</button>}
        </div>
      )}
    </Card>
  );
}
