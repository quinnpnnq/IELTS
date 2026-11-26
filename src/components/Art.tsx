// Linh vật cáo trắng (ảnh minh hoạ trong /Style, đã tối ưu bằng `npm run images`) + hoạ tiết vẽ tay
import reading from "../assets/art/fox-reading.webp";
import writing from "../assets/art/fox-writing.webp";
import watering from "../assets/art/fox-watering.webp";
import celebrate from "../assets/art/fox-celebrate.webp";
import relax from "../assets/art/fox-relax.webp";
import avatar from "../assets/art/fox-avatar.webp";
import leavesFlowers from "../assets/art/leaves-flowers.webp";
import leavesBranch from "../assets/art/leaves-branch.webp";
import garden from "../assets/art/garden-bg.webp";

export const ART = { reading, writing, watering, celebrate, relax, avatar, leavesFlowers, leavesBranch, garden };
export type FoxMood = "reading" | "writing" | "watering" | "celebrate" | "relax";

const ALT: Record<FoxMood, string> = {
  reading: "Cáo trắng đọc sách bên tách trà", writing: "Cáo trắng viết bài bên bàn học",
  watering: "Cáo trắng tưới mầm cây", celebrate: "Cáo trắng mừng thành tích bên cúp vàng", relax: "Cáo trắng nghỉ ngơi trong vườn",
};

/** Cáo trong hero: viền ảnh tan vào nền giấy, có bệ đỡ ánh sáng */
export function HeroFox({ mood, className }: { mood: FoxMood; className?: string }) {
  return (
    <div className={`hero-art ${className ?? ""}`}>
      <div className="ledge" />
      <img src={ART[mood]} alt={ALT[mood]} width={960} height={960} decoding="async" />
    </div>
  );
}

/** Cáo nhỏ dạng tròn (dùng trong card) */
export function FoxBadge({ mood, size = 120, className }: { mood: FoxMood; size?: number; className?: string }) {
  return (
    <img src={ART[mood]} alt={ALT[mood]} width={size} height={size} loading="lazy" decoding="async"
      className={className}
      style={{ width: size, height: size, objectFit: "cover", borderRadius: "50%",
        WebkitMaskImage: "radial-gradient(circle, #000 58%, transparent 72%)", maskImage: "radial-gradient(circle, #000 58%, transparent 72%)" }} />
  );
}

/** Nhánh nguyệt quế vẽ tay (như mockup) */
export function Laurel({ size = 64, flip, className }: { size?: number; flip?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 64 96" width={size * 0.67} height={size} className={className} aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M40 92 C22 70 18 44 30 6" fill="none" stroke="#6E9A4E" strokeWidth="3" strokeLinecap="round" />
      {[[30, 14, -30], [24, 28, -40], [21, 44, -50], [22, 60, -60], [27, 75, -70]].map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={x - 8} cy={y} rx="9" ry="4.6" transform={`rotate(${r} ${x - 8} ${y})`} fill={i % 2 ? "#8DB26B" : "#7EA267"} />
          <ellipse cx={x + 8} cy={y + 4} rx="9" ry="4.6" transform={`rotate(${-r - 10} ${x + 8} ${y + 4})`} fill={i % 2 ? "#7EA267" : "#9DBF7C"} />
        </g>
      ))}
    </svg>
  );
}

export function Sparkle({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className={className} aria-hidden="true">
      <defs><linearGradient id="spk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F6E3B4" /><stop offset="1" stopColor="#E0B460" /></linearGradient></defs>
      <path d="M20 2 C22 14 26 18 38 20 C26 22 22 26 20 38 C18 26 14 22 2 20 C14 18 18 14 20 2Z" fill="url(#spk)" />
    </svg>
  );
}

/** Bông lúa vàng 2 bên (card chuỗi ngày) */
export function Wreath({ children }: { children: React.ReactNode }) {
  const wheat = (flip?: boolean) => (
    <svg viewBox="0 0 40 90" width="34" height="78" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M30 88 C14 64 12 36 22 4" fill="none" stroke="#D2B27A" strokeWidth="2.4" strokeLinecap="round" />
      {[10, 22, 34, 46, 58, 70].map((y, i) => <ellipse key={i} cx={18 - i * 0.6} cy={y} rx="7" ry="3.6" transform={`rotate(-45 ${18 - i * 0.6} ${y})`} fill={i % 2 ? "#E3C68E" : "#D9B677"} />)}
    </svg>
  );
  return <div className="flex items-center justify-center gap-1">{wheat()}<div>{children}</div>{wheat(true)}</div>;
}

export function Sprout({ size = 64 }: { size?: number }) {
  return (
    <svg viewBox="0 0 80 64" width={size} height={size * 0.8} aria-hidden="true">
      <ellipse cx="40" cy="56" rx="26" ry="6" fill="#A9825A" opacity=".55" />
      <path d="M40 54 V30" stroke="#5F8C43" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M40 34 C26 34 18 24 18 14 C30 14 40 22 40 34Z" fill="#7EA267" />
      <path d="M40 30 C52 30 62 22 62 10 C48 10 40 18 40 30Z" fill="#8DB26B" />
    </svg>
  );
}
