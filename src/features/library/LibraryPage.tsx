import { useEffect, useState } from "react";
import { CheckCircle2, CircleDashed, FolderOpen, Upload } from "lucide-react";
import { Card, CardTitle, Chip } from "../../components/ui";
import { HeroFox } from "../../components/Art";
import { lessonRef, lessonsBy } from "../../domain/lessons";
import { bookKey, fileStore } from "../../lib/files";
import { loadManifest, type Manifest } from "../../lib/materials";
import { toast } from "../../store/toast";

const BOOKS = [{ n: 17, role: "Sách học chính" }, { n: 18, role: "Sách học chính + 16 file nghe" }, { n: 16, role: "Thi thử (tuần 4, 8)" }, { n: 19, role: "Thi thử (tuần 9–12)" }];

export function LibraryPage() {
  const [m, setM] = useState<Manifest | null>(null);
  const [uploaded, setUploaded] = useState<string[]>([]);
  const refresh = () => { loadManifest().then(setM); fileStore.keys().then(setUploaded).catch(() => setUploaded([])); };
  useEffect(refresh, []);
  const cam18L = lessonsBy("L").filter(x => x.book === 18);

  return (
    <div className="page-enter">
      <section className="hero !min-h-[220px]">
        <div><div className="script">your library</div><h1 className="hero-title !text-[clamp(36px,4.4vw,60px)]">Thư viện tài liệu</h1>
          <p className="hero-sub">Sách và file nghe trong thư mục <b>Tài liệu</b> được mở tự động, đúng trang của từng bài ♡</p></div>
        <HeroFox mood="reading" />
      </section>

      <Card stack className="mb-8">
        <CardTitle icon={<FolderOpen size={26} />}>Sách Cambridge</CardTitle>
        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          {BOOKS.map(b => {
            const local = !!m?.books[b.n], up = uploaded.includes(bookKey(b.n)), has = local || up;
            return (
              <div key={b.n} className={`flex items-center gap-4 p-4 rounded-[22px] border ${has ? "bg-gradient-to-br from-[#EEF5E2] to-paper border-sage" : "bg-cream/70 border-matcha"}`}>
                <div className={`w-16 h-20 rounded-[6px_14px_14px_6px] grid place-items-center text-center font-display text-paper leading-tight shadow-[3px_4px_0_#B7CCA0] ${has ? "bg-gradient-to-br from-moss to-moss-deep" : "bg-gradient-to-br from-gold to-gold-deep"}`}>
                  <span className="text-xs">Cam<br /><b className="text-2xl">{b.n}</b></span></div>
                <div className="flex-1">
                  <div className="font-bold">{b.role}</div>
                  <div className="text-sm muted flex items-center gap-1">{has ? <><CheckCircle2 size={15} className="text-moss-deep" />{local ? "Có trong thư mục Tài liệu" : "Đã tải lên trình duyệt"}</> : <><CircleDashed size={15} />Chưa có</>}</div>
                  {!local && <label className="btn btn-sm mt-2"><Upload size={14} />{up ? "Thay PDF" : "Chọn PDF"}
                    <input type="file" accept="application/pdf" hidden onChange={async e => { const f = e.target.files?.[0]; if (!f) return; toast("Đang lưu…"); await fileStore.put(bookKey(b.n), f); toast(`Đã lưu Cam ${b.n}`); refresh(); }} /></label>}
                </div>
              </div>
            );
          })}
        </div>
        <p className="muted text-sm mt-4">Thêm sách vào thư mục <b>Tài liệu</b> rồi khai báo trong <code>materials.config.json</code>, hoặc bấm "Chọn PDF" để lưu vào trình duyệt.</p>
      </Card>

      <Card stack>
        <CardTitle count={`${cam18L.filter(x => m?.audio[x.id] || uploaded.includes(`audio-${x.id}`)).length}/${cam18L.length}`}>File nghe Cam 18</CardTitle>
        <div className="flex flex-wrap gap-2 mt-4">
          {cam18L.map(x => { const ok = !!m?.audio[x.id] || uploaded.includes(`audio-${x.id}`);
            return <Chip key={x.id} gold={!ok}>{ok ? "✓" : "·"} {lessonRef(x.id).replace("Cam 18 · ", "")}</Chip>; })}
        </div>
      </Card>
    </div>
  );
}
