import { useMemo, useState } from "react";
import { BookOpen, CalendarDays, ChevronLeft, ChevronRight, Flame, Leaf, Play, Sprout as SproutIcon, Target, TrendingUp } from "lucide-react";
import { Bar, Card, CardTitle, Chip, Tag } from "../../components/ui";
import { HeroFox, Laurel, Sparkle, Sprout, Wreath, type FoxMood } from "../../components/Art";
import { PHASES, PROFILE, VOCAB_TOPICS } from "../../domain/content";
import { QUOTES, SKILL } from "../../domain/skills";
import { TOTAL_DAYS, dayProgress, getDay } from "../../domain/plan";
import { LESSONS, lessonsBy } from "../../domain/lessons";
import { addDays, dateStr, diffDays, parseDate, today } from "../../lib/date";
import { href, navigate } from "../../lib/router";
import { planIndexToday, streak, useStore } from "../../store/store";
import type { Task } from "../../domain/types";

export function TodayPage({ param }: { param?: string }) {
  const s = useStore();
  if (!s.startDate) return <Welcome />;

  const todayIdx = planIndexToday(s.startDate);
  const idx = param != null && !Number.isNaN(+param) ? Math.max(0, Math.min(TOTAL_DAYS - 1, +param)) : todayIdx;
  const isToday = idx === todayIdx;
  const day = getDay(idx), p = dayProgress(idx, s.done);
  const phase = PHASES.find(ph => day.week >= ph.weeks[0] && day.week <= ph.weeks[1])!;
  const next = day.tasks.find(t => !s.done[t.id]);
  const mood: FoxMood = p.ratio === 1 ? "celebrate" : day.d === 6 && !day.W.test ? "relax"
    : next?.k === "W" || next?.k === "E" ? "writing" : p.ratio > 0 ? "watering" : "reading";
  const hour = new Date().getHours();

  return (
    <div className="page-enter">
      {/* HERO */}
      <section className="hero mb-2">
        <div className="relative z-10 py-6">
          <div className="flex items-start gap-3">
            <Laurel size={96} className="hidden sm:block -mt-1 shrink-0" />
            <div>
              <h1 className="hero-title">Khu Vườn <span className="relative inline-block">IELTS<Sparkle className="absolute -right-10 -top-3" /></span></h1>
              <p className="hero-sub">
                {p.ratio === 1 ? "Xong cả ngày rồi! Khu vườn lại lớn thêm một chút ♡"
                  : `${hour < 11 ? "Chào buổi sáng" : hour < 18 ? "Chào buổi chiều" : "Chào buổi tối"} – gieo mục tiêu hôm nay, gặt band ${PROFILE.targetBand} ngày mai ♡`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-5">
            <Chip>🌿 Tuần {day.week} · {day.W.theme}</Chip>
            <Chip gold>{phase.name.split(" – ")[1]} · band {phase.target}</Chip>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <button className="btn btn-sm" disabled={idx === 0} onClick={() => navigate(`today/${idx - 1}`)} aria-label="Ngày trước"><ChevronLeft size={16} /></button>
            <span className="font-semibold w-full sm:w-auto order-first sm:order-none text-[15px]">{day.name} · ngày {idx + 1}/{TOTAL_DAYS} · {addDays(s.startDate, idx)}</span>
            <button className="btn btn-sm" disabled={idx === TOTAL_DAYS - 1} onClick={() => navigate(`today/${idx + 1}`)} aria-label="Ngày sau"><ChevronRight size={16} /></button>
            {!isToday && <a className="btn btn-sm btn-soft" href={href("today")}>Về hôm nay</a>}
          </div>
          {next && <button className="btn btn-primary mt-5" onClick={() => navigate(`task/${next.id}`)}><Play size={16} fill="currentColor" />Bắt đầu việc tiếp theo · {SKILL[next.k].label} {next.m}'</button>}
        </div>
        <HeroFox mood={mood} />
      </section>

      {/* BENTO */}
      <div className="grid grid-cols-1 md:grid-cols-6 xl:grid-cols-12 gap-6">
        <Card stack className="md:col-span-6 xl:col-span-5 xl:row-span-2 flex flex-col">
          <CardTitle icon={<SproutIcon size={30} />} count={`${p.n}/${p.total}`}>{isToday ? "Khu vườn hôm nay" : day.name}</CardTitle>
          {day.note && <p className="muted text-sm mt-2">⚠ {day.note}</p>}
          <ul className="mt-3 flex-1">
            {day.tasks.map(t => <TaskRow key={t.id} t={t} />)}
          </ul>
          <div className="mt-4"><Bar value={p.ratio} label="Tiến độ hôm nay" /></div>
          <div className="flex justify-between text-sm mt-2 muted">
            <span><b className="text-ink">{Math.round(p.ratio * 100)}%</b> · {p.mDone}/{p.mTotal} phút</span>
            <span>Bấm vào việc để bắt đầu – xong là tự tích</span>
          </div>
        </Card>

        <Card lift className="md:col-span-3 xl:col-span-3 text-center">
          <CardTitle icon={<Flame size={26} className="!text-[#E7894A]" />}>Chuỗi học tập</CardTitle>
          <Wreath><div className="font-display italic font-semibold text-[40px] leading-none text-title py-3 whitespace-nowrap">{streak(s.activity)} ngày</div></Wreath>
          <div className="flex justify-center -mt-1"><Sprout size={70} /></div>
        </Card>

        <CalendarCard className="md:col-span-3 xl:col-span-4" startDate={s.startDate} done={s.done} activity={s.activity} viewIdx={idx} />

        <QuoteCard className="md:col-span-3 xl:col-span-3" idx={idx} />
        <GoalsCard className="md:col-span-3 xl:col-span-4" />
      </div>

      <StatRow idx={todayIdx} />
    </div>
  );
}

function TaskRow({ t }: { t: Task }) {
  const done = useStore(s => !!s.done[t.id]);
  const setDone = useStore(s => s.setDone);
  const x = t.lesson ? LESSONS[t.lesson] : null;
  return (
    <li className="flex items-center gap-3 py-3 border-b border-dashed border-sage/60 last:border-0">
      <input type="checkbox" className="check" checked={done} onChange={e => setDone(t.id, e.target.checked)} aria-label={`Đánh dấu thủ công: ${t.t}`} />
      <button className="flex-1 min-w-0 text-left group" onClick={() => navigate(`task/${t.id}`)}>
        <div className="flex items-center gap-2"><Tag k={t.k} /><span className="text-xs muted">{t.m} phút</span></div>
        <div className={`font-semibold text-[16px] leading-snug mt-0.5 group-hover:text-moss-deep ${done ? "line-through decoration-sage text-ink-soft" : ""}`}>
          {x ? x.title : t.t}
        </div>
        {x && <div className="text-xs muted truncate">{x.topic}</div>}
      </button>
      <span className="hidden sm:inline-flex btn btn-sm btn-soft pointer-events-none">{done ? "Xem lại" : "Bắt đầu"} ▶</span>
    </li>
  );
}

function CalendarCard({ className, startDate, done, activity, viewIdx }:
  { className?: string; startDate: string; done: Record<string, boolean>; activity: Record<string, boolean>; viewIdx: number }) {
  const [cursor, setCursor] = useState(() => { const d = parseDate(addDays(startDate, viewIdx)); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const cells = useMemo(() => {
    const first = (cursor.getDay() + 6) % 7, days = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    return [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => new Date(cursor.getFullYear(), cursor.getMonth(), i + 1))];
  }, [cursor]);
  const t = today();
  return (
    <Card lift className={className}>
      <div className="flex items-center justify-between">
        <button className="icon-btn !w-9 !h-9 !shadow-none" aria-label="Tháng trước" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}><ChevronLeft size={18} /></button>
        <div className="font-display text-[21px] font-semibold text-title flex items-center gap-2"><CalendarDays size={20} className="text-leaf" />Tháng {cursor.getMonth() + 1}, {cursor.getFullYear()}</div>
        <button className="icon-btn !w-9 !h-9 !shadow-none" aria-label="Tháng sau" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 text-center text-[13px] font-semibold muted mt-3">{["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map(d => <div key={d}>{d}</div>)}</div>
      <div className="grid grid-cols-7 gap-y-1 text-center mt-1">
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const ds = dateStr(d), di = diffDays(startDate, ds), inPlan = di >= 0 && di < TOTAL_DAYS;
          const pr = inPlan ? dayProgress(di, done).ratio : 0;
          const isT = ds === t, isView = inPlan && di === viewIdx;
          return (
            <button key={i} disabled={!inPlan} onClick={() => navigate(`today/${di}`)}
              className={`relative mx-auto w-9 h-9 rounded-full text-[15px] font-semibold transition ${isT ? "bg-leaf text-paper" : isView ? "ring-2 ring-moss" : inPlan ? "hover:bg-mint" : "opacity-40"}`}
              aria-label={`${ds}${inPlan ? `, ngày ${di + 1}, xong ${Math.round(pr * 100)}%` : ""}`}>
              {d.getDate()}
              {inPlan && (pr === 1 || activity[ds]) && <span className={`absolute left-1/2 -translate-x-1/2 bottom-0.5 w-1.5 h-1.5 rounded-full ${pr === 1 ? "bg-moss-deep" : "bg-gold"} ${isT ? "!bg-paper" : ""}`} />}
            </button>
          );
        })}
      </div>
      <div className="flex gap-4 text-xs muted mt-2 justify-center"><span><i className="inline-block w-2 h-2 rounded-full bg-moss-deep mr-1" />xong cả ngày</span><span><i className="inline-block w-2 h-2 rounded-full bg-gold mr-1" />có học</span></div>
    </Card>
  );
}

function QuoteCard({ className, idx }: { className?: string; idx: number }) {
  const [en, vi] = QUOTES[idx % QUOTES.length];
  return (
    <Card lift className={`${className} relative overflow-hidden`}>
      <div className="font-display text-5xl leading-none text-leaf">“</div>
      <p className="font-display italic font-semibold text-[23px] leading-snug text-title -mt-3">{en}</p>
      <p className="font-display italic text-ink-soft mt-1">{vi} <span className="text-[#E7894A]">♡</span></p>
      <Leaf size={44} className="absolute right-4 bottom-3 text-sage rotate-[-20deg]" />
    </Card>
  );
}

function GoalsCard({ className }: { className?: string }) {
  const s = useStore();
  const cam18L = lessonsBy("L").filter(x => x.book === 18).map(x => x.id);
  const R = lessonsBy("R").map(x => x.id);
  const Wn = new Set(s.essays.map(e => e.promptId)).size;
  const learned = Object.values(s.cards).filter(c => c.box >= 4).length;
  const totalWords = Object.values(VOCAB_TOPICS).reduce((a, t) => a + t.words.length, 0);
  const rows: [React.ReactNode, string, number, number][] = [
    [<BookOpen size={22} />, "Listening Cam 18", cam18L.filter(id => s.lessonScores[id]).length, cam18L.length],
    [<BookOpen size={22} />, "Reading Cam 17–18", R.filter(id => s.lessonScores[id]).length, R.length],
    [<Target size={22} />, "Bài Writing đã viết", Wn, 14],
    [<SproutIcon size={22} />, "Từ đã thuộc", learned, totalWords],
  ];
  return (
    <Card lift className={className}>
      <CardTitle icon={<Target size={26} />}>Mục tiêu 12 tuần</CardTitle>
      <div className="mt-3 flex flex-col gap-3">
        {rows.map(([icon, label, a, b]) => (
          <div key={label} className="flex items-center gap-3">
            <span className="w-10 h-10 grid place-items-center rounded-2xl bg-mint text-moss-deep shrink-0">{icon}</span>
            <div className="flex-1">
              <div className="flex justify-between text-[15px] font-semibold"><span>{label}</span><span>{a}/{b}</span></div>
              <Bar thin value={b ? a / b : 0} label={label} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function StatRow({ idx }: { idx: number }) {
  const s = useStore();
  const fullDays = Array.from({ length: idx + 1 }, (_, i) => dayProgress(i, s.done)).filter(p => p.ratio === 1).length;
  const stats: [React.ReactNode, string, string][] = [
    [<BookOpen size={44} />, String(Object.keys(s.cards).length), "Thẻ từ đã học"],
    [<Sprout size={56} />, `${streak(s.activity)} ngày`, "Chuỗi học tập 🔥"],
    [<TrendingUp size={44} />, `${Math.round((fullDays / TOTAL_DAYS) * 100)}%`, `Lộ trình · ${fullDays}/${TOTAL_DAYS} ngày trọn vẹn`],
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
      {stats.map(([icon, big, label]) => (
        <Card key={label} lift className="!rounded-[999px] flex items-center gap-5 !px-8">
          <span className="text-leaf shrink-0">{icon}</span>
          <div><div className="font-display italic font-bold text-[38px] leading-none text-title">{big}</div><div className="font-semibold mt-1">{label}</div></div>
        </Card>
      ))}
    </div>
  );
}

function Welcome() {
  const start = useStore(s => s.start);
  const [date, setDate] = useState(today());
  return (
    <div className="page-enter">
      <section className="hero">
        <div className="py-6">
          <div className="flex items-start gap-3"><Laurel size={96} className="hidden sm:block shrink-0" />
            <div><h1 className="hero-title">Khu Vườn <span className="relative inline-block">IELTS<Sparkle className="absolute -right-10 -top-3" /></span></h1>
              <p className="hero-sub">Gieo mục tiêu hôm nay, gặt band {PROFILE.targetBand} ngày mai ♡</p></div></div>
        </div>
        <HeroFox mood="watering" />
      </section>
      <Card stack className="max-w-3xl">
        <CardTitle icon={<SproutIcon size={30} />}>Lộ trình riêng của bạn</CardTitle>
        <p className="mt-3">Từ <b>{PROFILE.startBand}</b> lên <b>{PROFILE.targetBand}</b> trong <b>{PROFILE.weeks} tuần</b>, <b>{PROFILE.minutesPerDay} phút/ngày</b>.
          Học bằng Cambridge 17 & 18 (Listening dùng Cam 18), mỗi bài chỉ làm 1 lần. Cam 16 & 19 để dành thi thử.</p>
        <div className="rounded-[20px] bg-[#FBF3E4] border border-gold p-4 my-4 text-[15px]">
          <b>Nói thật trước khi bắt đầu:</b> tăng 2.5 band trong 12 tuần là mục tiêu rất cao. 60 phút/ngày ≈ 84 giờ, thường đủ +1 đến +1.5 band
          (mốc an toàn ~5.5). Để chạm 6.5, nên thêm 30–60 phút <i>học thụ động</i> mỗi ngày và không bỏ buổi.
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="font-semibold">Ngày bắt đầu <input type="date" className="field ml-2" value={date} onChange={e => setDate(e.target.value)} /></label>
          <button className="btn btn-primary" onClick={() => start(date || today())}>Bắt đầu lộ trình</button>
        </div>
      </Card>
    </div>
  );
}
