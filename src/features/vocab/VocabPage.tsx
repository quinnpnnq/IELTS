import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpenText, Check, RotateCcw, Volume2, X } from "lucide-react";
import { Card, CardTitle } from "../../components/ui";
import { FoxBadge, HeroFox } from "../../components/Art";
import { WEEKS } from "../../domain/content";
import { lessonRef } from "../../domain/lessons";
import { allWords, sessionQueue, type WordItem } from "../../domain/vocab";
import { today } from "../../lib/date";
import { say } from "../../lib/hooks";
import { useCurrentWeek, useStore } from "../../store/store";
import { toast } from "../../store/toast";
import type { Task } from "../../domain/types";
import { TaskBanner } from "../study/TaskBanner";

export function VocabPage({ task }: { task?: Task }) {
  const s = useStore();
  const week = useCurrentWeek();
  const words = useMemo(() => allWords(s.custom), [s.custom]);
  // Hàng đợi chỉ tạo khi mở trang; thẻ quên sẽ quay lại cuối phiên
  const [queue, setQueue] = useState<WordItem[]>(() => {
    const q = sessionQueue(words, s.cards, week, today(), s.newToday.date === today() ? s.newToday.count : 0);
    return [...q.due, ...q.fresh].sort(() => Math.random() - 0.5);
  });
  const [flipped, setFlipped] = useState(false);
  const finished = useRef(false);
  useEffect(() => {
    if (queue.length === 0 && !finished.current) {
      finished.current = true;
      if (task) s.complete(task.id); else s.autoComplete(t => t.k === "V");
    }
  }, [queue.length, task, s]);

  const card = queue[0];
  const answer = (remembered: boolean) => {
    if (!card) return;
    s.answerCard(card.id, remembered);
    setQueue(q => (remembered ? q.slice(1) : [...q.slice(1), q[0]]));
    setFlipped(false);
  };
  const learned = words.filter(x => (s.cards[x.id]?.box ?? 0) >= 4).length;

  return (
    <div className="page-enter">
      {task && <TaskBanner task={task} hint="Ôn hết thẻ là tự hoàn thành" />}
      <section className="hero !min-h-[220px]">
        <div><div className="script">the word garden</div>
          <h1 className="hero-title !text-[clamp(34px,4vw,56px)]">Vườn từ vựng</h1>
          <p className="hero-sub">Tưới từ mỗi ngày – thẻ nhớ rồi sẽ giãn dần lịch ôn ♡</p></div>
        <HeroFox mood="watering" />
      </section>
      <div className="grid sm:grid-cols-3 gap-6 mb-8">
        {[["Còn trong phiên", queue.length], ["Đã thuộc (hộp ≥ 4)", `${learned}/${words.length}`], ["Từ chép từ bài Cam", s.custom.filter(c => c.src).length]].map(([a, b]) => (
          <Card key={a as string} lift><div className="muted font-semibold">{a}</div><div className="font-display italic font-bold text-[38px] text-title leading-tight">{b}</div></Card>
        ))}
      </div>

      <div className="relative max-w-3xl mx-auto mb-10">
        <div className="absolute -right-6 -bottom-8 z-10 pointer-events-none hidden sm:block"><FoxBadge mood={card ? (flipped ? "celebrate" : "reading") : "relax"} size={150} /></div>
        <Card stack className="min-h-[280px] grid place-items-center text-center !px-10 cursor-pointer select-none"
          role="button" tabIndex={0} aria-label={card ? `Lật thẻ ${card.w}` : "Hết thẻ"}
          onClick={() => card && setFlipped(f => !f)} onKeyDown={e => { if (card && (e.key === " " || e.key === "Enter")) { e.preventDefault(); setFlipped(f => !f); } }}>
          {card ? (
            <div>
              <div className="muted text-sm">{card.topic} · {s.cards[card.id] ? `hộp ${s.cards[card.id].box}` : "từ mới"}</div>
              <div className="font-display font-semibold text-[clamp(32px,5vw,48px)] text-title mt-2 leading-tight">{card.w}</div>
              {card.extra?.ipa && <div className="text-[19px] text-ink-soft mt-1 font-[Segoe_UI,Arial,sans-serif]" lang="en">{card.extra.ipa}</div>}
              {flipped ? (<>
                <div className="text-[21px] font-bold text-moss-deep mt-2">{card.m}</div>
                {card.ex && <div className="italic muted mt-2 max-w-xl mx-auto">{card.ex}</div>}
                <WordDetails w={card} />
              </>) : <div className="muted mt-3">Tự nghĩ nghĩa + đặt 1 câu, rồi bấm để lật thẻ</div>}
            </div>
          ) : (
            <div><div className="font-display italic text-[32px] text-title">Hết thẻ hôm nay 🌿</div>
              <div className="muted">Quay lại ngày mai, hoặc chép thêm từ trong bài Reading/Listening.</div></div>
          )}
        </Card>
        {card && flipped && (
          <div className="flex justify-center gap-3 mt-6">
            <button className="btn btn-danger" onClick={() => answer(false)}><RotateCcw size={16} />Quên – ôn lại</button>
            <button className="btn btn-primary" onClick={() => answer(true)}><Check size={16} />Nhớ</button>
            <button className="btn" onClick={() => say(card.w)}><Volume2 size={16} />Nghe</button>
          </div>
        )}
      </div>

      <AddWordCard week={week} />
      <WordList words={words} week={week} />
    </div>
  );
}

/** Đồng nghĩa · trái nghĩa · cụm từ đi kèm (mặt sau thẻ) */
function WordDetails({ w }: { w: WordItem }) {
  const x = w.extra;
  if (!x || (!x.syn.length && !x.ant.length && !x.col.length)) return null;
  const row = (label: string, items: string[], cls: string) => items.length > 0 && (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      <span className="text-xs font-extrabold uppercase tracking-wide muted w-full sm:w-auto">{label}</span>
      {items.map(i => <span key={i} className={`px-3 py-0.5 rounded-full text-[15px] font-semibold border ${cls}`}>{i}</span>)}
    </div>
  );
  return (
    <div className="mt-4 pt-3 border-t border-dashed border-sage/70 flex flex-col gap-2 max-w-xl mx-auto" onClick={e => e.stopPropagation()}>
      {row("Đồng nghĩa", x.syn, "bg-mint border-sage/70 text-moss-deep")}
      {row("Trái nghĩa", x.ant, "bg-rose-soft border-[#E3B9AA] text-[#7A3A28]")}
      {x.col.length > 0 && (
        <div className="text-left mt-1">
          <span className="text-xs font-extrabold uppercase tracking-wide muted">Cụm từ đi kèm</span>
          <ul className="mt-1 pl-5 list-disc text-[15.5px] space-y-1">{x.col.map(c => (
            <li key={c.en}><i className="font-semibold text-ink">{c.en}</i>{c.vi && <span className="text-ink-soft"> – {c.vi}</span>}</li>))}</ul>
        </div>
      )}
    </div>
  );
}

function AddWordCard({ week }: { week: number }) {
  const addWord = useStore(s => s.addWord);
  const empty = { w: "", m: "", ex: "", src: "", ipa: "", syn: "", ant: "", col: "" };
  const [f, setF] = useState(empty);
  const put = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const options = (WEEKS[week - 1]?.L ?? []).concat(WEEKS[week - 1]?.R ?? []).filter((x): x is string => !!x);
  return (
    <Card className="mb-6">
      <CardTitle icon={<BookOpenText size={26} />}>Thêm từ</CardTitle>
      <form className="flex flex-col gap-2 mt-3" onSubmit={e => {
        e.preventDefault(); if (!f.w.trim() || !f.m.trim()) return toast("Nhập từ và nghĩa");
        addWord({ w: f.w.trim(), m: f.m.trim(), ex: f.ex.trim(), src: f.src, ipa: f.ipa.trim(), syn: f.syn.trim(), ant: f.ant.trim(), col: f.col.trim() });
        toast(`Đã thêm "${f.w.trim()}" – thẻ sẽ có trong phiên sau`); setF({ ...empty, src: f.src });
      }}>
        <div className="flex flex-wrap gap-2">
          <input className="field flex-1 min-w-[140px]" placeholder="Từ / cụm từ *" value={f.w} onChange={put("w")} />
          <input className="field flex-1 min-w-[140px]" placeholder="Nghĩa tiếng Việt *" value={f.m} onChange={put("m")} />
          <input className="field flex-[2] min-w-[200px]" placeholder="Câu ví dụ / câu trong bài" value={f.ex} onChange={put("ex")} />
          <select className="field" value={f.src} onChange={put("src")} aria-label="Nguồn">
            <option value="">Nguồn: khác</option>{options.map(id => <option key={id} value={id}>{lessonRef(id)}</option>)}
          </select>
        </div>
        <details className="leafy">
          <summary>Thêm phiên âm, đồng / trái nghĩa, cụm từ (tuỳ chọn)</summary>
          <div className="flex flex-wrap gap-2 mt-2">
            <input className="field flex-1 min-w-[140px]" placeholder="Phiên âm, vd /əˈbɪləti/" value={f.ipa} onChange={put("ipa")} />
            <input className="field flex-1 min-w-[140px]" placeholder="Đồng nghĩa (cách nhau dấu phẩy)" value={f.syn} onChange={put("syn")} />
            <input className="field flex-1 min-w-[140px]" placeholder="Trái nghĩa (cách nhau dấu phẩy)" value={f.ant} onChange={put("ant")} />
            <input className="field flex-[2] min-w-[220px]" placeholder="Cụm từ = nghĩa, vd be able to = có thể; the ability to do sth = khả năng làm gì" value={f.col} onChange={put("col")} />
          </div>
        </details>
        <button className="btn btn-primary self-start">Thêm</button>
      </form>
    </Card>
  );
}

function WordList({ words, week }: { words: WordItem[]; week: number }) {
  const s = useStore();
  const groups = [...new Set(words.map(x => x.topic))];
  return (
    <Card>
      <CardTitle>Danh sách từ</CardTitle>
      {groups.map(g => {
        const list = words.filter(x => x.topic === g), mine = list[0].week === 0, locked = list[0].week > week;
        return (
          <details key={g} className="leafy border-b border-dashed border-sage/50 py-1">
            <summary>{g} <span className="muted font-normal">({list.length})</span> {locked && "🔒"}</summary>
            <table className="soft my-2"><thead><tr><th>Từ</th><th>Phiên âm</th><th>Nghĩa</th><th>Hộp</th>{mine && <th />}</tr></thead>
              <tbody>{list.map(x => (
                <tr key={x.id}><td className="font-semibold">{x.w}</td><td className="text-ink-soft whitespace-nowrap">{x.extra?.ipa ?? ""}</td><td>{x.m}</td><td>{s.cards[x.id]?.box ?? "–"}</td>
                  {mine && <td><button className="btn btn-sm" onClick={() => s.removeWord(x.id)} aria-label={`Xoá ${x.w}`}><X size={14} /></button></td>}</tr>
              ))}</tbody></table>
          </details>
        );
      })}
    </Card>
  );
}
