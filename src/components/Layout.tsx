import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Bell, BookOpenText, ChevronDown, Home, Library, Map, Mic, PenLine, Search, Settings, Sprout as SproutIcon, TrendingUp, X } from "lucide-react";
import { ART } from "./Art";
import { href, navigate, useRoute } from "../lib/router";
import { planIndexToday, streak, useStore } from "../store/store";
import { useToast } from "../store/toast";
import { dayProgress, getDay } from "../domain/plan";
import { allWords, sessionQueue } from "../domain/vocab";
import { LESSONS, lessonRef } from "../domain/lessons";
import { today } from "../lib/date";
import { useSync } from "../lib/sync";
import { SYNC_LABEL, SyncIcon } from "../features/settings/SyncCard";

export const NAV = [
  { page: "today", label: "Trang chủ", short: "Hôm nay", icon: Home },
  { page: "roadmap", label: "Lộ trình", short: "Lộ trình", icon: Map },
  { page: "vocab", label: "Từ vựng", short: "Từ vựng", icon: BookOpenText },
  { page: "writing", label: "Writing", short: "Viết", icon: PenLine },
  { page: "speaking", label: "Speaking", short: "Nói", icon: Mic },
  { page: "progress", label: "Thống kê", short: "Tiến độ", icon: TrendingUp },
  { page: "library", label: "Thư viện", short: "Tài liệu", icon: Library },
] as const;

/** Trang nào được tô sáng trên menu (trang làm bài thuộc "Trang chủ") */
const navOf = (page: string) => (page === "task" ? "today" : page === "lesson" ? "roadmap" : page);

export function Layout({ children }: { children: ReactNode }) {
  const { page } = useRoute();
  const [palette, setPalette] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(p => !p); } };
    const onScroll = () => document.documentElement.style.setProperty("--sy", String(scrollY));
    addEventListener("keydown", onKey); addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("keydown", onKey); removeEventListener("scroll", onScroll); };
  }, []);
  const current = navOf(page);

  return (
    <>
      <div className="backdrop" aria-hidden="true">
        <div className="garden" style={{ backgroundImage: `url(${ART.garden})` }} />
        <div className="wash" /><div className="grain" />
      </div>
      <a href="#main" className="sr-only focus:not-sr-only" onClick={e => { e.preventDefault(); document.getElementById("main")?.focus(); }}>Bỏ qua tới nội dung</a>
      <div className="shell">
        <aside className="sidebar" aria-label="Điều hướng chính">
          <a href={href("today")} className="flex flex-col items-center gap-2 no-underline mb-6">
            <img src={ART.avatar} alt="" width={84} height={84} className="rounded-full shadow-[0_10px_20px_-10px_rgb(53_69_46/.5)] ring-4 ring-[#F4F1E4]" />
            <span className="font-display italic font-semibold text-[25px] leading-none text-title">Khu Vườn IELTS</span>
            <span className="script !text-[19px]">4.0 → 6.5</span>
          </a>
          <nav className="flex flex-col gap-1.5">
            {NAV.map(n => (
              <a key={n.page} href={href(n.page)} className="nav-item" aria-current={current === n.page ? "page" : undefined}>
                <n.icon size={22} strokeWidth={1.9} />{n.label}
              </a>
            ))}
          </nav>
          <div className="mt-auto pt-4 border-t border-matcha/80">
            <a href={href("settings")} className="nav-item" aria-current={current === "settings" ? "page" : undefined}><Settings size={22} strokeWidth={1.9} />Cài đặt</a>
          </div>
        </aside>

        <div className="min-w-0">
          <Topbar onSearch={() => setPalette(true)} />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        </div>
      </div>

      <nav className="mobile-nav" aria-label="Điều hướng">
        {NAV.slice(0, 6).map(n => (
          <a key={n.page} href={href(n.page)} aria-current={current === n.page ? "page" : undefined}><n.icon size={20} />{n.short}</a>
        ))}
      </nav>
      <img src={ART.leavesFlowers} alt="" aria-hidden="true" className="foliage br" />
      <img src={ART.leavesBranch} alt="" aria-hidden="true" className="foliage tl" />
      {palette && <CommandPalette onClose={() => setPalette(false)} />}
      <ToastHost />
    </>
  );
}

function Topbar({ onSearch }: { onSearch: () => void }) {
  const s = useStore();
  const sync = useSync(x => x.status);
  const email = useSync(x => x.email);
  const [open, setOpen] = useState<"bell" | "me" | null>(null);
  const idx = planIndexToday(s.startDate);
  const week = Math.floor(idx / 7) + 1;
  const q = sessionQueue(allWords(s.custom), s.cards, week, today(), s.newToday.date === today() ? s.newToday.count : 0);
  const cardsDue = q.due.length + q.fresh.length;
  const p = s.startDate ? dayProgress(idx, s.done) : null;
  const left = s.startDate ? getDay(idx).tasks.filter(t => !s.done[t.id]) : [];
  const alerts = (cardsDue > 0 ? 1 : 0) + (left.length > 0 ? 1 : 0);

  return (
    <header className="topbar">
      <button className="search" onClick={onSearch} aria-label="Tìm kiếm (Ctrl+K)">
        <Search size={22} className="text-ink" />
        <span className="flex-1 text-left truncate"><span className="hint-text">Tìm bài học, từ vựng, trang…</span></span>
        <span className="kbd">Ctrl + K</span>
      </button>
      <a className="icon-btn" href={href("settings")} title={SYNC_LABEL[sync]} aria-label={`Đồng bộ: ${SYNC_LABEL[sync]}`}><SyncIcon /></a>
      <div className="relative">
        <button className="icon-btn" aria-label="Thông báo" aria-expanded={open === "bell"} onClick={() => setOpen(open === "bell" ? null : "bell")}>
          <Bell size={23} />{alerts > 0 && <span className="dot-alert" />}
        </button>
        {open === "bell" && (
          <Popover onClose={() => setOpen(null)}>
            <div className="font-display italic text-xl text-title mb-2">Nhắc nhở</div>
            {!s.startDate && <p className="muted">Bắt đầu lộ trình ở trang chủ nhé.</p>}
            {cardsDue > 0 && <a className="block py-2 no-underline" href={href("vocab")}>🌱 {cardsDue} thẻ từ đang chờ ôn</a>}
            {left.length > 0 && <a className="block py-2 no-underline" href={href("task/" + left[0].id)}>📋 Còn {left.length} việc hôm nay · {Math.round((p?.ratio ?? 0) * 100)}% xong</a>}
            {s.startDate && alerts === 0 && <p className="muted">Hôm nay đã xong hết. Khu vườn đang xanh tốt 🌿</p>}
          </Popover>
        )}
      </div>
      <div className="relative">
        <button className="flex items-center gap-2 pl-1.5 pr-4 h-[52px] rounded-full bg-paper/90 border border-matcha shadow-[var(--shadow-soft)]"
          aria-label="Tài khoản" aria-expanded={open === "me"} onClick={() => setOpen(open === "me" ? null : "me")}>
          <img src={ART.avatar} alt="" width={42} height={42} className="rounded-full" /><ChevronDown size={20} />
        </button>
        {open === "me" && (
          <Popover onClose={() => setOpen(null)} right>
            <div className="flex items-center gap-3 mb-3"><img src={ART.avatar} alt="" width={48} height={48} className="rounded-full" />
              <div className="min-w-0"><div className="font-bold truncate">{email ?? "Học viên IELTS"}</div><div className="muted text-sm">{SYNC_LABEL[sync]}</div></div></div>
            <div className="py-1">🔥 Chuỗi học: <b>{streak(s.activity)} ngày</b></div>
            <div className="py-1"><SproutIcon size={16} className="inline text-leaf" /> Tuần <b>{week}</b>/12</div>
            <a className="btn btn-sm mt-3 w-full" href={href("library")}>Thư viện tài liệu</a>
            <a className="btn btn-sm mt-2 w-full" href={href("settings")}>Cài đặt & sao lưu</a>
          </Popover>
        )}
      </div>
    </header>
  );
}

function Popover({ children, onClose, right }: { children: ReactNode; onClose: () => void; right?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const c = () => onClose();
    addEventListener("keydown", k); setTimeout(() => addEventListener("click", c), 0);
    return () => { removeEventListener("keydown", k); removeEventListener("click", c); };
  }, [onClose]);
  return (
    <div className={`card absolute z-50 mt-3 w-72 !p-5 ${right ? "right-0" : "right-0 md:-right-24"}`} onClick={e => e.stopPropagation()} role="dialog">
      {children}
    </div>
  );
}

function CommandPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const custom = useStore(s => s.custom);
  const results = useMemo(() => {
    const n = q.trim().toLowerCase();
    const pages = NAV.map(x => ({ key: "p" + x.page, label: x.label, hint: "Trang", go: x.page }));
    if (!n) return pages;
    const lessons = Object.values(LESSONS).filter(x => `${x.title} ${x.topic} ${lessonRef(x.id)}`.toLowerCase().includes(n))
      .slice(0, 8).map(x => ({ key: x.id, label: x.title, hint: lessonRef(x.id), go: x.skill === "W" ? `writing/${x.id}` : x.skill === "S" ? `speaking/${x.id}` : `lesson/${x.id}` }));
    const words = allWords(custom).filter(w => w.w.toLowerCase().includes(n) || w.m.toLowerCase().includes(n))
      .slice(0, 6).map(w => ({ key: w.id, label: `${w.w} — ${w.m}`, hint: w.topic, go: "vocab" }));
    return [...pages.filter(p => p.label.toLowerCase().includes(n)), ...lessons, ...words];
  }, [q, custom]);
  const [sel, setSel] = useState(0);
  useEffect(() => setSel(0), [q]);
  const go = (path: string) => { navigate(path); onClose(); };

  return (
    <div className="fixed inset-0 z-[70] grid place-items-start justify-center pt-[12vh] bg-ink/25 backdrop-blur-[2px] px-4" onClick={onClose}>
      <div className="card w-full max-w-xl !p-3" role="dialog" aria-label="Tìm kiếm" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-3">
          <Search size={20} />
          <input autoFocus className="flex-1 bg-transparent outline-none py-3 text-[17px]" placeholder="Tìm bài Cambridge, từ vựng, trang…"
            value={q} onChange={e => setQ(e.target.value)}
            onKeyDown={e => {
              if (e.key === "ArrowDown") { e.preventDefault(); setSel(i => Math.min(results.length - 1, i + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setSel(i => Math.max(0, i - 1)); }
              if (e.key === "Enter" && results[sel]) go(results[sel].go);
              if (e.key === "Escape") onClose();
            }} />
          <button className="icon-btn !w-9 !h-9 !shadow-none" onClick={onClose} aria-label="Đóng"><X size={18} /></button>
        </div>
        <ul className="max-h-[50vh] overflow-auto mt-2" role="listbox">
          {results.map((r, i) => (
            <li key={r.key} role="option" aria-selected={i === sel}>
              <button className={`w-full text-left px-4 py-2.5 rounded-2xl flex justify-between gap-4 ${i === sel ? "bg-mint" : ""}`} onMouseEnter={() => setSel(i)} onClick={() => go(r.go)}>
                <span className="font-semibold truncate">{r.label}</span><span className="muted text-sm shrink-0">{r.hint}</span>
              </button>
            </li>
          ))}
          {!results.length && <li className="px-4 py-3 muted">Không tìm thấy.</li>}
        </ul>
      </div>
    </div>
  );
}

function ToastHost() {
  const { msg, key } = useToast();
  if (!msg) return null;
  return <div key={key} className="toast" role="status"><img src={ART.avatar} alt="" width={26} height={26} className="rounded-full" />{msg}</div>;
}
