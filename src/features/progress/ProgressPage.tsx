import { useState } from "react";
import { NotebookPen, TrendingUp, X } from "lucide-react";
import { Card, CardTitle, Chip, Tag } from "../../components/ui";
import { FoxBadge, HeroFox } from "../../components/Art";
import { PROFILE } from "../../domain/content";
import { LESSONS, lessonRef } from "../../domain/lessons";
import { SKILL } from "../../domain/skills";
import { TOTAL_DAYS, dayProgress } from "../../domain/plan";
import { expectedBand, overall, pct } from "../../domain/scoring";
import { diffDays, today } from "../../lib/date";
import { useStore } from "../../store/store";
import { toast } from "../../store/toast";
import type { MockScore, SkillKey } from "../../domain/types";

export function ProgressPage() {
  const s = useStore();
  const rows = Object.entries(s.lessonScores).filter(([id]) => LESSONS[id]).map(([id, v]) => ({ ...LESSONS[id], ...v }));
  const by = (k: "L" | "R") => { const r = rows.filter(x => x.skill === k); return { n: r.length, c: r.reduce((a, x) => a + x.correct, 0), t: r.reduce((a, x) => a + x.total, 0) }; };
  const L = by("L"), R = by("R");
  const types: Record<string, { c: number; t: number }> = {};
  rows.forEach(x => x.qtypes.split(",").map(q => q.trim()).forEach(q => { types[q] ??= { c: 0, t: 0 }; types[q].c += x.correct; types[q].t += x.total; }));
  const typeRows = Object.entries(types).sort((a, b) => a[1].c / a[1].t - b[1].c / b[1].t);
  const fullDays = Array.from({ length: TOTAL_DAYS }, (_, i) => dayProgress(i, s.done)).filter(p => p.ratio === 1).length;
  const sorted = s.scores.slice().sort((a, b) => a.date.localeCompare(b.date));
  const last = sorted.at(-1);

  return (
    <div className="page-enter">
      <section className="hero !min-h-[220px]">
        <div><div className="script">your growth</div><h1 className="hero-title !text-[clamp(36px,4.4vw,60px)]">Thống kê tiến bộ</h1>
          <p className="hero-sub">Mỗi con số là một chiếc lá mới trong khu vườn ♡</p></div>
        <HeroFox mood="celebrate" />
      </section>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {([["Ngày trọn vẹn", `${fullDays}/${TOTAL_DAYS}`, ""], ["Listening Cam 18", `${pct(L.c, L.t)}%`, `${L.n} part · 6.5 ≈ 65–72%`],
          ["Reading Cam 17–18", `${pct(R.c, R.t)}%`, `${R.n} passage · 6.5 ≈ 67–72%`], ["Bài viết · Thẻ từ", `${s.essays.length} · ${Object.keys(s.cards).length}`, ""]] as const)
          .map(([a, b, c]) => <Card key={a} lift><div className="muted font-semibold">{a}</div><div className="font-display italic font-bold text-[36px] text-title leading-tight">{b}</div>{c && <div className="muted text-sm">{c}</div>}</Card>)}
      </div>

      {last && s.startDate && <PaceCard last={last} start={s.startDate} />}

      <div className="grid xl:grid-cols-2 gap-6 mb-8 items-start">
        <Card stack>
          <CardTitle icon={<TrendingUp size={26} />}>Dạng câu hỏi hay sai</CardTitle>
          {typeRows.length ? <table className="soft mt-3"><thead><tr><th>Dạng</th><th>Đúng</th><th>%</th></tr></thead>
            <tbody>{typeRows.map(([q, v]) => <tr key={q}><td>{q}</td><td>{v.c}/{v.t}</td><td><b>{pct(v.c, v.t)}%</b></td></tr>)}</tbody></table>
            : <p className="muted mt-2">Làm bài Listening/Reading và lưu kết quả để xem thống kê.</p>}
          {rows.length > 0 && <details className="leafy mt-3"><summary>Kết quả từng bài ({rows.length})</summary>
            <table className="soft mt-2"><tbody>{rows.sort((a, b) => b.date.localeCompare(a.date)).map(x =>
              <tr key={x.id}><td>{lessonRef(x.id)}: {x.title}</td><td>{x.correct}/{x.total}</td><td>{x.date}</td></tr>)}</tbody></table></details>}
        </Card>
        <MockCard />
      </div>
      <ErrorLog />
    </div>
  );
}

function PaceCard({ last, start }: { last: MockScore; start: string }) {
  const o = overall(last.l, last.r, last.w, last.s), exp = expectedBand(diffDays(start, last.date), TOTAL_DAYS);
  const ok = o >= exp - 0.25;
  const weakest = ([["Listening", last.l], ["Reading", last.r], ["Writing", last.w], ["Speaking", last.s]] as const).slice().sort((a, b) => a[1] - b[1])[0][0];
  return (
    <Card className={`mb-8 flex flex-wrap items-center gap-6 ${ok ? "bg-gradient-to-r from-[#EEF5E2] to-paper" : "bg-gradient-to-r from-[#FBF3E4] to-paper"}`}>
      <FoxBadge mood={ok ? "celebrate" : "reading"} size={110} />
      <div className="flex-1"><div className="script">{ok ? "on track" : "let's adjust"}</div>
        <p className="m-0 text-[17px]">Overall gần nhất <b>{o}</b> {ok ? "– đúng hoặc vượt tiến độ" : "– thấp hơn mốc kỳ vọng"} (~{exp.toFixed(1)}).
          {!ok && <> Tăng thời gian học thụ động và xem lại kỹ năng thấp nhất: <b>{weakest}</b>.</>}</p></div>
    </Card>
  );
}

function MockCard() {
  const s = useStore();
  const [v, setV] = useState({ date: today(), l: 4, r: 4, w: 4, s: 4 });
  const sc = s.scores.slice().sort((a, b) => a.date.localeCompare(b.date));
  const W = 560, H = 210, Lp = 30, B = 22, minB = 3, maxB = 8;
  const x = (i: number) => Lp + (sc.length === 1 ? (W - Lp) / 2 : (i * (W - Lp - 10)) / Math.max(1, sc.length - 1));
  const y = (b: number) => H - B - ((b - minB) / (maxB - minB)) * (H - B - 10);
  const series = [["l", "#6F9BB0"], ["r", "#7EA267"], ["w", "#C9A36A"], ["s", "#C98F82"], ["o", "#35452E"]] as const;
  const val = (e: MockScore, k: string) => (k === "o" ? overall(e.l, e.r, e.w, e.s) : e[k as "l"]);
  return (
    <Card stack>
      <CardTitle>Điểm thi thử</CardTitle>
      <div className="flex flex-wrap items-center gap-2 mt-3">
        <input type="date" className="field" value={v.date} onChange={e => setV({ ...v, date: e.target.value })} />
        {(["l", "r", "w", "s"] as const).map(k => <label key={k} className="font-semibold">{k.toUpperCase()} <select className="field" value={v[k]} onChange={e => setV({ ...v, [k]: +e.target.value })}>
          {Array.from({ length: 17 }, (_, i) => 1 + i * 0.5).map(b => <option key={b} value={b}>{b.toFixed(1)}</option>)}</select></label>)}
        <button className="btn btn-primary" onClick={() => { s.addScore(v); s.autoComplete(t => t.k === "T"); toast(`Overall ${overall(v.l, v.r, v.w, v.s)}`); }}>Lưu</button>
      </div>
      {sc.length ? (
        <>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full mt-4" role="img" aria-label="Biểu đồ điểm thi thử">
            {[4, 5, 6, 7, 8].map(b => <g key={b}><line x1={Lp} x2={W} y1={y(b)} y2={y(b)} stroke="#E3EAD6" /><text x="2" y={y(b) + 4} fontSize="11" fill="#5E6B55">{b}.0</text></g>)}
            <line x1={Lp} x2={W} y1={y(PROFILE.targetBand)} y2={y(PROFILE.targetBand)} stroke="#5E8A4A" strokeDasharray="5 4" />
            {series.map(([k, c]) => <g key={k}>
              <polyline fill="none" stroke={c} strokeWidth={k === "o" ? 3 : 1.6} points={sc.map((e, i) => `${x(i)},${y(val(e, k))}`).join(" ")} />
              {sc.map((e, i) => <circle key={i} cx={x(i)} cy={y(val(e, k))} r="3.2" fill={c} />)}</g>)}
            {sc.map((e, i) => <text key={i} x={x(i) - 14} y={H - 4} fontSize="11" fill="#5E6B55">{e.date.slice(5)}</text>)}
          </svg>
          <div className="flex flex-wrap gap-3 text-sm">{series.map(([k, c]) => <span key={k}><span style={{ color: c }}>●</span> {({ l: "Listening", r: "Reading", w: "Writing", s: "Speaking", o: "Overall" })[k]}</span>)}</div>
          <table className="soft mt-3"><thead><tr><th>Ngày</th><th>L</th><th>R</th><th>W</th><th>S</th><th>Overall</th><th /></tr></thead>
            <tbody>{sc.slice().reverse().map(e => <tr key={e.id}><td>{e.date}</td><td>{e.l}</td><td>{e.r}</td><td>{e.w}</td><td>{e.s}</td><td><b>{overall(e.l, e.r, e.w, e.s)}</b></td>
              <td><button className="btn btn-sm" onClick={() => s.removeScore(e.id)} aria-label="Xoá"><X size={14} /></button></td></tr>)}</tbody></table>
        </>
      ) : <p className="muted mt-3">Chưa có điểm. Nhập sau mỗi bài mini test / thi thử.</p>}
    </Card>
  );
}

function ErrorLog() {
  const s = useStore();
  const [k, setK] = useState<SkillKey>("W"), [wrong, setWrong] = useState(""), [right, setRight] = useState("");
  return (
    <Card stack>
      <CardTitle icon={<NotebookPen size={26} />} count={s.errors.length}>Sổ lỗi</CardTitle>
      <form className="flex flex-wrap gap-2 mt-3" onSubmit={e => {
        e.preventDefault(); if (!wrong.trim() || !right.trim()) return toast("Nhập cả lỗi sai và cách đúng");
        s.addError({ k, wrong: wrong.trim(), right: right.trim() }); s.autoComplete(t => t.k === "E"); setWrong(""); setRight("");
      }}>
        <select className="field" value={k} onChange={e => setK(e.target.value as SkillKey)}>{(["W", "S", "G", "L", "R", "V", "P"] as SkillKey[]).map(x => <option key={x} value={x}>{SKILL[x].label}</option>)}</select>
        <input className="field flex-1 min-w-[160px]" placeholder="Câu/từ sai" value={wrong} onChange={e => setWrong(e.target.value)} />
        <input className="field flex-1 min-w-[160px]" placeholder="Cách đúng / bài học" value={right} onChange={e => setRight(e.target.value)} />
        <button className="btn btn-primary">Ghi lỗi</button>
      </form>
      <ul className="mt-3">{s.errors.slice().reverse().map(e => (
        <li key={e.id} className="flex flex-wrap items-center gap-2 py-2 border-b border-dashed border-sage/50">
          <Tag k={e.k} /><s className="text-rose">{e.wrong}</s> → <b className="text-moss-deep">{e.right}</b>
          <Chip>{e.date}</Chip><button className="btn btn-sm ml-auto" onClick={() => s.removeError(e.id)} aria-label="Xoá"><X size={14} /></button></li>))}
        {!s.errors.length && <li className="muted">Chưa có lỗi nào. Mỗi lần làm bài, ghi ít nhất 3 lỗi.</li>}</ul>
    </Card>
  );
}
