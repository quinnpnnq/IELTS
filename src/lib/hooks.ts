import { useCallback, useEffect, useRef, useState } from "react";

/** Đồng hồ đếm ngược. onEnd chạy 1 lần khi về 0. */
export function useCountdown(seconds: number, onEnd?: () => void) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const end = useRef(onEnd); end.current = onEnd;
  useEffect(() => { setLeft(seconds); setRunning(false); }, [seconds]);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft(l => {
      if (l <= 1) { clearInterval(id); setRunning(false); queueMicrotask(() => end.current?.()); return 0; }
      return l - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [running]);
  const start = useCallback((s?: number) => { if (s) setLeft(s); setRunning(true); }, []);
  const stop = useCallback(() => setRunning(false), []);
  return { left, running, start, stop };
}

export function beep() {
  try { const a = new AudioContext(), o = a.createOscillator(); o.connect(a.destination); o.frequency.value = 880; o.start(); o.stop(a.currentTime + 0.4); } catch { /* không có loa */ }
}

export function say(text: string) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text); u.lang = "en-GB"; u.rate = 0.9;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}

/** Ghi âm bằng micro, trả về url để nghe lại */
export function useRecorder(onDone?: () => void) {
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const cb = useRef(onDone); cb.current = onDone;
  const toggle = async () => {
    if (rec) { rec.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream), chunks: Blob[] = [];
      r.ondataavailable = e => chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        setUrl(old => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(new Blob(chunks, { type: r.mimeType })); });
        setRec(null); cb.current?.();
      };
      r.start(); setRec(r);
    } catch (e) { alert("Không truy cập được micro: " + (e as Error).message); }
  };
  return { recording: !!rec, url, toggle };
}
