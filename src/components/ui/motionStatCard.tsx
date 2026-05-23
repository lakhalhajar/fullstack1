import { memo, useEffect } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface MotionStatCardProps {
  title: string;
  /** Numeric target for spring animation; use 0 while loading */
  value: number;
  sub: string;
  icon: LucideIcon;
  /** Tailwind classes for icon container, e.g. `bg-amber-500` */
  color: string;
  trend?: number;
  loading?: boolean;
  /** Applied to the animated number each frame */
  formatValue?: (n: number) => string;
  /** Appended after formatted value, e.g. `/mo` */
  valueSuffix?: string;
}

const springConfig = { stiffness: 90, damping: 22, mass: 0.85 };

function AnimatedValue({
  value,
  enabled,
  formatValue,
  valueSuffix = '',
}: {
  value: number;
  enabled: boolean;
  formatValue: (n: number) => string;
  valueSuffix?: string;
}) {
  const spring = useSpring(0, springConfig);
  const display = useTransform(spring, (latest: number) =>
    `${formatValue(latest)}${valueSuffix}`,
  );

  useEffect(() => {
    if (enabled) {
      spring.set(value);
    } else {
      spring.set(0);
    }
  }, [spring, value, enabled]);

  if (!enabled) {
    return <span className="text-3xl font-bold text-slate-900">—</span>;
  }

  return (
    <motion.span className="text-3xl font-bold text-slate-900 tabular-nums">
      {display}
    </motion.span>
  );
}

function MotionStatCardComponent({
  title,
  value,
  sub,
  icon: Icon,
  color,
  trend,
  loading = false,
  formatValue = (n: number) => Math.round(n).toLocaleString('en-US'),
  valueSuffix = '',
}: MotionStatCardProps) {
  const isPos = (trend ?? 0) >= 0;
  const enabled = !loading;

  return (
    <motion.article
      className="rounded-xl border border-violet-500/20 bg-white/[0.02] p-5 shadow-[0_0_28px_rgba(139,92,246,0.12),0_8px_32px_rgba(15,23,42,0.06)] backdrop-blur-xl"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{
        y: -3,
        boxShadow:
          '0 0 36px rgba(139, 92, 246, 0.2), 0 12px 40px rgba(15, 23, 42, 0.08)',
        borderColor: 'rgba(139, 92, 246, 0.35)',
      }}
    >
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <motion.div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}
          whileHover={{ scale: 1.06 }}
          transition={{ type: 'spring', stiffness: 400, damping: 18 }}
        >
          <Icon size={18} className="text-white" strokeWidth={2} />
        </motion.div>
      </div>

      <AnimatedValue
        value={value}
        enabled={enabled}
        formatValue={formatValue}
        valueSuffix={valueSuffix}
      />

      <div className="mt-2 flex items-center justify-between">
        <p className="text-xs text-slate-500">{sub}</p>
        {trend !== undefined && !loading && (
          <motion.div
            className={`flex items-center gap-0.5 text-xs font-medium ${
              isPos ? 'text-emerald-600' : 'text-red-500'
            }`}
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.35 }}
          >
            <ArrowUpRight size={13} className={isPos ? '' : 'rotate-180'} />
            {Math.abs(trend).toFixed(1)}%
          </motion.div>
        )}
      </div>
    </motion.article>
  );
}

const MotionStatCard = memo(MotionStatCardComponent);
export default MotionStatCard;