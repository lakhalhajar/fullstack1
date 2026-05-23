import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Zap,
  BarChart2,
  Target,
} from 'lucide-react';
import { useAnalytics } from '../../hooks/useAnalytics';
import type { MetricSeries } from '../../hooks/useAnalytics';

type MetricDataPoint = MetricSeries['data'][number];

interface MiniBarChartProps {
  data: MetricDataPoint[];
  color?: string;
}

interface MiniLineChartProps {
  data: MetricDataPoint[];
  color?: string;
}

interface MetricCardProps {
  title: string;
  value: string;
  change: number;
  icon: LucideIcon;
  chart: React.ReactNode;
  accentColor: string;
}

interface ComparisonChartConfig {
  series: MetricSeries;
  label: string;
  color: string;
  fmt: (v: number) => string;
}

const glassPanel =
  'rounded-xl border border-violet-500/20 bg-white/[0.02] backdrop-blur-xl shadow-[0_0_28px_rgba(139,92,246,0.12),0_8px_32px_rgba(59,130,246,0.08)]';

const rowEase = [0.22, 1, 0.36, 1] as const;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: rowEase },
  },
};

function MiniBarChart({ data, color = 'bg-violet-500' }: MiniBarChartProps) {
  const max = Math.max(...data.map((d: MetricDataPoint) => d.value), 1);

  return (
    <div className="flex h-16 items-end gap-1">
      {data.map((d: MetricDataPoint, i: number) => (
        <div key={`${d.label}-${i}`} className="group relative flex flex-1 flex-col items-center gap-1">
          <div className="pointer-events-none absolute -top-7 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded border border-violet-500/30 bg-slate-900/95 px-1.5 py-0.5 text-xs text-slate-200 opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
            {d.label}: {d.value.toLocaleString('en-US')}
          </div>
          <motion.div
            className={`w-full rounded-t-sm ${color}`}
            initial={{ height: 4 }}
            animate={{ height: `${(d.value / max) * 56}px` }}
            transition={{ duration: 0.6, delay: i * 0.04, ease: rowEase }}
            style={{ minHeight: '4px' }}
          />
        </div>
      ))}
    </div>
  );
}

function MiniLineChart({ data, color = '#a78bfa' }: MiniLineChartProps) {
  if (data.length < 2) return null;

  const max = Math.max(...data.map((d: MetricDataPoint) => d.value), 1);
  const min = Math.min(...data.map((d: MetricDataPoint) => d.value), 0);
  const range = max - min || 1;
  const w = 280;
  const h = 64;
  const gradId = `grad-${color.replace('#', '')}`;

  const pts = data.map((d: MetricDataPoint, i: number) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((d.value - min) / range) * (h - 8) - 4;
    return `${x},${y}`;
  });

  const areaPath = `M ${pts[0]} L ${pts.join(' L ')} L ${w},${h} L 0,${h} Z`;
  const linePath = `M ${pts.join(' L ')}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-16 w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {data.map((d: MetricDataPoint, i: number) => {
        const [x, y] = pts[i].split(',').map(Number);
        return <circle key={`${d.label}-${i}`} cx={x} cy={y} r="3" fill={color} />;
      })}
    </svg>
  );
}

function MetricCard({
  title,
  value,
  change,
  icon: Icon,
  chart,
  accentColor,
}: MetricCardProps) {
  const isPos = change >= 0;

  return (
    <motion.div
      variants={itemVariants}
      className={`${glassPanel} p-5 transition-shadow hover:shadow-[0_0_40px_rgba(139,92,246,0.18),0_12px_40px_rgba(59,130,246,0.1)]`}
      whileHover={{ y: -3 }}
    >
      <div className="mb-3 flex items-center justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-[0_0_16px_rgba(139,92,246,0.25)] ${accentColor}`}
        >
          <Icon size={18} className="text-white" strokeWidth={2} />
        </div>
        <div
          className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
            isPos
              ? 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20'
              : 'bg-red-500/10 text-red-400 ring-1 ring-red-500/20'
          }`}
        >
          {isPos ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {Math.abs(change).toFixed(1)}%
        </div>
      </div>
      <p className="mb-0.5 text-2xl font-bold text-white">{value}</p>
      <p className="mb-4 text-xs text-slate-400">{title}</p>
      <div className="mt-auto">{chart}</div>
      <div className="mt-2 flex justify-between text-xs text-slate-500">
        {['6m ago', '', '', '', '', 'Now'].map((l: string, i: number) => (
          <span key={i}>{l}</span>
        ))}
      </div>
    </motion.div>
  );
}

export default function AnalyticsView() {
  const { loading, getMetricSeries, getLatestMetric, getPreviousMetric } = useAnalytics();

  const pctChange = (metric: string): number => {
    const latest = getLatestMetric(metric);
    const prev = getPreviousMetric(metric);
    if (!prev) return 0;
    return ((latest - prev) / prev) * 100;
  };

  const fmtCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(n);

  const fmtNum = (n: number) => n.toFixed(1);

  if (loading) {
    return (
      <div
        className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2 xl:grid-cols-4"
        style={{ backgroundColor: '#030712' }}
      >
        {Array.from({ length: 4 }).map((_: unknown, i: number) => (
          <div
            key={i}
            className={`${glassPanel} animate-pulse space-y-3 p-5`}
          >
            <div className="flex justify-between">
              <div className="h-10 w-10 rounded-xl bg-white/[0.06]" />
              <div className="h-6 w-14 rounded-full bg-white/[0.06]" />
            </div>
            <div className="h-7 w-24 rounded bg-white/[0.06]" />
            <div className="h-3 w-32 rounded bg-white/[0.06]" />
            <div className="h-16 rounded bg-white/[0.04]" />
          </div>
        ))}
      </div>
    );
  }

  const revSeries: MetricSeries = getMetricSeries('monthly_revenue');
  const inqSeries: MetricSeries = getMetricSeries('inquiry_velocity');
  const convSeries: MetricSeries = getMetricSeries('conversion_rate');
  const dealSeries: MetricSeries = getMetricSeries('avg_deal_value');

  const revMax = Math.max(...revSeries.data.map((r: MetricDataPoint) => r.value), 1);
  const inqMax = Math.max(...inqSeries.data.map((r: MetricDataPoint) => r.value), 1);

  const comparisonCharts: ComparisonChartConfig[] = [
    {
      series: convSeries,
      label: 'Conversion Rate (%)',
      color: 'bg-emerald-500 hover:bg-emerald-400',
      fmt: (v: number) => `${v.toFixed(1)}%`,
    },
    {
      series: dealSeries,
      label: 'Avg Deal Value',
      color: 'bg-violet-600 hover:bg-violet-500',
      fmt: (v: number) => fmtCurrency(v),
    },
  ];

  return (
    <motion.div
      className="min-h-full space-y-6 p-6"
      style={{ backgroundColor: '#030712' }}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Monthly Revenue"
          value={fmtCurrency(getLatestMetric('monthly_revenue'))}
          change={pctChange('monthly_revenue')}
          icon={DollarSign}
          accentColor="bg-gradient-to-br from-amber-500 to-amber-600"
          chart={<MiniLineChart data={revSeries.data} color="#f59e0b" />}
        />
        <MetricCard
          title="Inquiry Velocity"
          value={`${getLatestMetric('inquiry_velocity').toFixed(0)}/mo`}
          change={pctChange('inquiry_velocity')}
          icon={Zap}
          accentColor="bg-gradient-to-br from-blue-500 to-violet-600"
          chart={<MiniBarChart data={inqSeries.data} color="bg-blue-400" />}
        />
        <MetricCard
          title="Conversion Rate"
          value={`${fmtNum(getLatestMetric('conversion_rate'))}%`}
          change={pctChange('conversion_rate')}
          icon={Target}
          accentColor="bg-gradient-to-br from-emerald-500 to-emerald-600"
          chart={<MiniLineChart data={convSeries.data} color="#34d399" />}
        />
        <MetricCard
          title="Avg. Deal Value"
          value={fmtCurrency(getLatestMetric('avg_deal_value'))}
          change={pctChange('avg_deal_value')}
          icon={BarChart2}
          accentColor="bg-gradient-to-br from-violet-600 to-indigo-700"
          chart={<MiniBarChart data={dealSeries.data} color="bg-violet-400" />}
        />
      </div>

      {/* Revenue & inquiry detail */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <motion.div variants={itemVariants} className={`${glassPanel} p-5`}>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white">Revenue Trend</h3>
              <p className="mt-0.5 text-sm text-slate-400">Monthly revenue over 6 months</p>
            </div>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300">
              6 months
            </span>
          </div>
          <div className="flex h-40 items-end gap-2">
            {revSeries.data.map((d: MetricDataPoint, i: number) => (
              <div
                key={`${d.label}-${i}`}
                className="group relative flex flex-1 flex-col items-center gap-2"
              >
                <div className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-violet-500/25 bg-slate-900/95 px-2 py-1 text-xs text-slate-200 opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
                  {fmtCurrency(d.value)}
                </div>
                <motion.div
                  className="w-full rounded-t-lg bg-gradient-to-t from-amber-600 to-amber-400"
                  initial={{ height: 6 }}
                  animate={{ height: `${(d.value / revMax) * 120}px` }}
                  transition={{ duration: 0.7, delay: i * 0.05, ease: rowEase }}
                  style={{ minHeight: '6px' }}
                />
                <span className="text-xs text-slate-500">{d.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className={`${glassPanel} p-5`}>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white">Inquiry Velocity</h3>
              <p className="mt-0.5 text-sm text-slate-400">Inbound inquiries per month</p>
            </div>
            <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-300">
              6 months
            </span>
          </div>
          <div className="flex h-40 items-end gap-2">
            {inqSeries.data.map((d: MetricDataPoint, i: number) => (
              <div
                key={`${d.label}-${i}`}
                className="group relative flex flex-1 flex-col items-center gap-2"
              >
                <div className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-blue-500/25 bg-slate-900/95 px-2 py-1 text-xs text-slate-200 opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
                  {d.value.toLocaleString('en-US')} inquiries
                </div>
                <motion.div
                  className="w-full rounded-t-lg bg-gradient-to-t from-blue-600 to-violet-400"
                  initial={{ height: 6 }}
                  animate={{ height: `${(d.value / inqMax) * 120}px` }}
                  transition={{ duration: 0.7, delay: i * 0.05, ease: rowEase }}
                  style={{ minHeight: '6px' }}
                />
                <span className="text-xs text-slate-500">{d.label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Conversion & deal comparison */}
      <motion.div variants={itemVariants} className={`${glassPanel} p-5`}>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-white">Conversion Rate & Avg Deal Value</h3>
            <p className="mt-0.5 text-sm text-slate-400">Side-by-side performance comparison</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {comparisonCharts.map((config: ComparisonChartConfig) => {
            const seriesMax = Math.max(
              ...config.series.data.map((r: MetricDataPoint) => r.value),
              1,
            );

            return (
              <div key={config.label}>
                <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">
                  {config.label}
                </p>
                <div className="flex h-28 items-end gap-2">
                  {config.series.data.map((d: MetricDataPoint, i: number) => (
                    <div
                      key={`${config.label}-${d.label}-${i}`}
                      className="group relative flex flex-1 flex-col items-center gap-1.5"
                    >
                      <div className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-violet-500/25 bg-slate-900/95 px-2 py-1 text-xs text-slate-200 opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
                        {config.fmt(d.value)}
                      </div>
                      <motion.div
                        className={`w-full ${config.color} rounded-t-md`}
                        initial={{ height: 4 }}
                        animate={{ height: `${(d.value / seriesMax) * 96}px` }}
                        transition={{ duration: 0.7, delay: i * 0.05, ease: rowEase }}
                        style={{ minHeight: '4px' }}
                      />
                      <span className="text-xs text-slate-500">{d.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}