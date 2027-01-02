import { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "framer-motion";

/** prefix, numeric part (as written, to preserve decimal places), suffix */
function parseStatValue(value: string): [string, string, string] | null {
  const match = value.match(/^([^\d]*)(\d+\.?\d*)(.*)$/);
  if (!match) return null;
  return [match[1], match[2], match[3]];
}

/**
 * Renders a stat value (e.g. "11s", "3.4x", "−92%") as static text by
 * default -- so it's the real, correct text from first paint, with nothing
 * for SEO or a no-JS client to miss -- then counts up from 0 to that value
 * once it scrolls into view, for visitors with JS.
 */
export function AnimatedStat({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -100px 0px" });
  const [display, setDisplay] = useState(value);
  // Memoized so its reference is stable across the re-renders the animation
  // itself causes -- otherwise a new array each render would retrigger the
  // effect below on every tick and the count would never advance past 0.
  const parsed = useMemo(() => parseStatValue(value), [value]);

  useEffect(() => {
    if (!isInView || !parsed) return;
    const [prefix, numStr, suffix] = parsed;
    const target = parseFloat(numStr);
    const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
    const duration = 1200;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(`${prefix}${(target * eased).toFixed(decimals)}${suffix}`);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isInView, parsed]);

  return <span ref={ref}>{display}</span>;
}
