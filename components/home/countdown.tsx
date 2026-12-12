"use client";

import { useEffect, useState } from "react";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function CountdownTimer() {
  const [remaining, setRemaining] = useState<{ h: string; m: string; s: string } | null>(null);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      const hours = Math.floor(diff / 3_600_000);
      const minutes = Math.floor((diff % 3_600_000) / 60_000);
      const seconds = Math.floor((diff % 60_000) / 1000);
      setRemaining({ h: pad(hours), m: pad(minutes), s: pad(seconds) });
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-mist sm:text-[11px]">
      <span className="hidden sm:inline">Ends in</span>
      <div className="flex items-center gap-1">
        {(["h", "m", "s"] as const).map((unit, index) => (
          <span key={unit} className="flex items-center gap-1">
            {index > 0 ? <span className="text-gold/60">:</span> : null}
            <span className="grid h-7 min-w-8 place-items-center rounded-md border border-hairline bg-ink/70 px-1 font-mono text-xs font-semibold tabular-nums text-champagne sm:h-8 sm:min-w-9">
              {remaining ? remaining[unit] : "--"}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
