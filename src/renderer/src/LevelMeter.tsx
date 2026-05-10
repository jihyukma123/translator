import { useEffect, useRef } from 'react';

interface Props {
  getLevels: (() => number[]) | null;
  bars?: number;
  active: boolean;
}

export function LevelMeter({ getLevels, bars = 14, active }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<HTMLSpanElement[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active || !getLevels) {
      // Reset bars to baseline when inactive.
      barRefs.current.forEach((el) => {
        if (el) el.style.transform = 'scaleY(0.08)';
      });
      return;
    }

    const tick = () => {
      const levels = getLevels();
      for (let i = 0; i < bars; i++) {
        const el = barRefs.current[i];
        if (!el) continue;
        const v = levels[i] ?? 0;
        // Boost low levels so quiet speech is visible, clamp to [0.08, 1].
        const scale = Math.max(0.08, Math.min(1, Math.pow(v, 0.6) * 1.4));
        el.style.transform = `scaleY(${scale})`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [active, getLevels, bars]);

  return (
    <div className="meter" ref={containerRef} aria-hidden>
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            if (el) barRefs.current[i] = el;
          }}
        />
      ))}
    </div>
  );
}
