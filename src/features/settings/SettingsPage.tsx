import { useState } from "react";
import { Download, RotateCcw, Settings, Upload } from "lucide-react";
import { Card, CardTitle } from "../../components/ui";
import { HeroFox } from "../../components/Art";
import { today } from "../../lib/date";
import { snapshot, useStore, type Data } from "../../store/store";
import { useSync } from "../../lib/sync";
import { toast } from "../../store/toast";
import { SyncCard } from "./SyncCard";

export function SettingsPage() {
  const s = useStore();
  const signedIn = useSync(x => !!x.email);
  const [start, setStart] = useState(s.startDate ?? today());
  const exportData = () => {
    const blob = new Blob([JSON.stringify(snapshot(s), null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `ielts-backup-${today()}.json`; a.click();
  };
  return (
    <div className="page-enter">
      <section className="hero !min-h-[220px]">
        <div><div className="script">settings</div><h1 className="hero-title !text-[clamp(36px,4.4vw,60px)]">Cài đặt & đồng bộ</h1>
          <p className="hero-sub">{signedIn ? "Tiến độ đang được đồng bộ lên mây ♡" : "Bật đồng bộ để học tiếp trên mọi thiết bị ♡"}</p></div>
        <HeroFox mood="relax" />
      </section>
      <SyncCard />
      <Card stack className="max-w-3xl">
        <CardTitle icon={<Settings size={26} />}>Lộ trình</CardTitle>
        <div className="flex flex-wrap items-center gap-3 mt-3">
          <label className="font-semibold">Ngày bắt đầu <input type="date" className="field ml-2" value={start} onChange={e => setStart(e.target.value)} /></label>
          <button className="btn" onClick={() => { s.start(start); toast("Đã đổi ngày bắt đầu"); }}>Lưu</button>
        </div>
        <CardTitle className="mt-8">Sao lưu</CardTitle>
        <div className="flex flex-wrap gap-3 mt-3">
          <button className="btn btn-primary" onClick={exportData}><Download size={16} />Xuất dữ liệu (JSON)</button>
          <label className="btn"><Upload size={16} />Nhập dữ liệu
            <input type="file" accept=".json" hidden onChange={async e => {
              const f = e.target.files?.[0]; if (!f) return;
              try { s.replaceAll(JSON.parse(await f.text()) as Partial<Data>); toast("Đã nhập dữ liệu"); } catch { toast("File không hợp lệ"); }
            }} /></label>
          <button className="btn btn-danger" onClick={() => confirm(`Xoá TOÀN BỘ tiến độ, bài viết, điểm và thẻ từ?${signedIn ? " Bản trên mây cũng sẽ bị xoá theo." : ""} Không thể hoàn tác.`) && s.reset()}>
            <RotateCcw size={16} />Xoá toàn bộ tiến độ</button>
        </div>
        <p className="muted text-sm mt-3">Supabase gói Free không tự sao lưu – vẫn nên xuất file mỗi tuần. File sao lưu không gồm sách PDF và file nghe.</p>
      </Card>
    </div>
  );
}
