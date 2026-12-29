import { motion } from "motion/react";

export function Pile({ label, count }: { label: string; count: number }) {
  return (
    <div className="pile">
      <div className="stack" aria-hidden="true">
        {Array.from({ length: Math.min(count, 5) }, (_, i) => <i key={i} style={{ translate: `${i * 3}px ${-i * 3}px` }} />)}
      </div>
      <span>{label}</span>
      <motion.strong key={count} initial={{ scale: 1.7 }} animate={{ scale: 1 }}>{count}</motion.strong>
    </div>
  );
}
