import { Map as MapIcon } from "lucide-react";
import { Bar, Card, CardTitle, Chip } from "../../components/ui";
import { HeroFox, Laurel } from "../../components/Art";
import { PHASES, VOCAB_TOPICS, WEEKS } from "../../domain/content";
import { LESSONS, shortRef } from "../../domain/lessons";
import { dayProgress } from "../../domain/plan";
import { href } from "../../lib/router";
import { planIndexToday, useStore } from "../../store/store";

const KIND: [string, "L" | "R" | "W" | "S"][] = [["Listening", "L"], ["Reading", "R"], ["Writing", "W"], ["Speaking", "S"]];

export function RoadmapPage() {
  const s = useStore();
  const cw = s.startDate ? Math.floor(planIndexToday(s.startDate) / 7) + 1 : 0;
  const link = (id: string) => LESSONS[id].skill === "W" ? `writing/${id}` : LESSONS[id].skill === "S" ? `speaking/${id}` : `lesson/${id}`;

  return (
    <div className="page-enter">
      <section className="hero !min-h-[240px]">
        <div className="flex items-start gap-3"><Laurel size={90} className="hidden sm:block shrink-0" />
          <div><div className="script">the 12-week path</div>
            <h1 className="hero-title !text-[clamp(36px,4.4vw,64px)]">Lộ trình 12 tuần</h1>
            <p className="hero-sub">Cambridge 17 & 18 · mỗi tuần một chủ đề · khó dần · không bài nào lặp lại</p></div></div>
        <HeroFox mood="watering" />
      </section>

      {PHASES.map(ph => (
        <Card key={ph.id} stack className="mb-10">
          <CardTitle icon={<MapIcon size={26} />} count={`band ${ph.target}`}>{ph.name}</CardTitle>
          <p className="muted mt-1">{ph.desc}</p>
          <div className="mt-3">
            {WEEKS.filter(W => W.w >= ph.weeks[0] && W.w <= ph.weeks[1]).map(W => {
              let mD = 0, mT = 0;
              if (s.startDate) for (let d = 0; d < 7; d++) { const p = dayProgress((W.w - 1) * 7 + d, s.done); mD += p.mDone; mT += p.mTotal; }
              return (
                <div key={W.w} className={`grid md:grid-cols-[180px_1fr_120px] gap-4 py-4 px-3 -mx-3 rounded-[20px] border-t border-dashed border-sage/60 ${W.w === cw ? "bg-gradient-to-r from-[#EEF5E2] to-[#FBF6EA] ring-1 ring-sage" : ""}`}>
                  <div>
                    <a className="font-display italic font-semibold text-[22px] text-title no-underline" href={href(`today/${(W.w - 1) * 7}`)}>Tuần {W.w}</a>
                    <div className="font-semibold text-sm">{W.theme}</div>
                    {W.test && <div className="mt-1"><Chip gold>{W.test.kind === "full" ? "Thi thử" : "Mini test"}: {W.test.ref}</Chip></div>}
                  </div>
                  <dl className="grid grid-cols-[88px_1fr] gap-x-3 gap-y-1 text-[14px] m-0">
                    {KIND.map(([label, k]) => (
                      <div key={k} className="contents">
                        <dt className="muted font-bold">{label}</dt>
                        <dd className="m-0 flex flex-wrap gap-x-3">{W[k].map((id, i) => id
                          ? <a key={i} href={href(link(id))} className="no-underline hover:underline" title={LESSONS[id].qtypes}>
                              <span className="muted">{shortRef(id)}</span> {LESSONS[id].title}{s.lessonScores[id] ? ` ✓${s.lessonScores[id].correct}` : ""}</a>
                          : <span key={i} className="muted">{k === "L" ? "(nghe sâu / chép chính tả)" : "(viết lại bài cũ)"}</span>)}</dd>
                      </div>
                    ))}
                    <dt className="muted font-bold">Ngữ pháp</dt><dd className="m-0">{W.grammar}</dd>
                    <dt className="muted font-bold">Từ vựng</dt><dd className="m-0">{VOCAB_TOPICS[W.vocab].name}</dd>
                  </dl>
                  <div><Bar thin value={mT ? mD / mT : 0} label={`Tuần ${W.w}`} /><div className="muted text-sm mt-1">{mT ? Math.round((mD / mT) * 100) : 0}%</div></div>
                </div>
              );
            })}
          </div>
        </Card>
      ))}
    </div>
  );
}
