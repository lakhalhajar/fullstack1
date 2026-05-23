import { motion } from 'framer-motion';
import {
  BarChart3,
  Brain,
  Building2,
  ChevronRight,
  Sparkles,
  Users,
} from 'lucide-react';

interface LandingPageProps {
  onEnter: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.15 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

const features: {
  title: string;
  description: string;
  icon: React.ElementType;
}[] = [
  {
    title: 'Live Portfolio Analytics',
    description:
      'Real-time KPIs, revenue trends, and occupancy intelligence across your entire estate portfolio.',
    icon: BarChart3,
  },
  {
    title: 'Enterprise CRM',
    description:
      'Unified client pipeline, engagement scoring, and executive-ready relationship visibility.',
    icon: Users,
  },
  {
    title: 'AI Property Intelligence',
    description:
      'Predictive valuations, market signals, and portfolio optimization powered by Nexus AI.',
    icon: Brain,
  },
];

export default function LandingPage({ onEnter }: LandingPageProps) {
  return (
    <div
      className="relative min-h-screen overflow-hidden text-slate-100"
      style={{ backgroundColor: '#030712' }}
    >
      {/* Ambient glow layers */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
      >
        <div className="absolute -top-32 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-blue-600/15 blur-[100px]" />
        <div className="absolute top-1/3 left-0 h-[300px] w-[300px] rounded-full bg-indigo-500/10 blur-[80px]" />
      </div>

      {/* Subtle grid texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
        aria-hidden
      />

      <motion.div
        className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-12 md:px-10 md:py-16"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Brand mark */}
        <motion.header variants={itemVariants} className="flex items-center gap-3">
          <motion.div
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 shadow-[0_0_24px_rgba(139,92,246,0.35)]"
            whileHover={{ scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          >
            <Building2 size={20} className="text-violet-300" strokeWidth={2} />
          </motion.div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-violet-400/90">
              Enterprise Edition
            </p>
            <p className="text-sm font-medium text-slate-400">
              AETHELRED · ELITE ESTATE NEXUS
            </p>
          </div>
        </motion.header>

        {/* Hero */}
        <motion.section variants={itemVariants} className="mt-16 flex-1 md:mt-20">
          <motion.div
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-white/5 px-4 py-1.5 text-xs font-medium text-violet-200 backdrop-blur-xl"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <Sparkles size={14} className="text-violet-400" />
            Built for institutional real estate leaders
          </motion.div>

          <motion.h1
            className="max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight text-white md:text-6xl lg:text-7xl"
            variants={itemVariants}
          >
            <motion.span
              className="block"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              Command your
            </motion.span>
            <motion.span
              className="block bg-gradient-to-r from-violet-300 via-blue-300 to-violet-200 bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              global estate empire.
            </motion.span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-400 md:text-xl"
          >
            A cinematic enterprise nexus for portfolio command, CRM excellence, and
            AI-driven property intelligence — engineered for boards, funds, and
            family offices that demand zero compromise.
          </motion.p>
        </motion.section>

        {/* Features grid */}
        <motion.section
          variants={itemVariants}
          className="mt-14 grid gap-5 md:grid-cols-3 md:gap-6"
        >
          {features.map((feature, index: number) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.title}
                className="group relative rounded-2xl border border-violet-500/20 p-6 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-[20px]"
                style={{ backgroundColor: 'rgba(17, 24, 39, 0.4)' }}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 + index * 0.1, duration: 0.6 }}
                whileHover={{
                  y: -6,
                  borderColor: 'rgba(139, 92, 246, 0.45)',
                  boxShadow:
                    '0 12px 40px rgba(88, 28, 135, 0.25), inset 0 1px 0 rgba(255,255,255,0.08)',
                }}
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10">
                  <Icon size={22} className="text-violet-300" strokeWidth={1.75} />
                </div>
                <h3 className="text-base font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {feature.description}
                </p>
              </motion.article>
            );
          })}
        </motion.section>

        {/* CTA */}
        <motion.section
          variants={itemVariants}
          className="mt-16 flex flex-col items-center pb-8 md:mt-20"
        >
          <motion.button
            type="button"
            onClick={onEnter}
            className="group relative flex items-center gap-3 overflow-hidden rounded-2xl px-10 py-4 text-base font-semibold text-white"
            style={{
              background:
                'linear-gradient(135deg, rgba(139, 92, 246, 0.9) 0%, rgba(59, 130, 246, 0.85) 100%)',
              boxShadow:
                '0 0 40px rgba(139, 92, 246, 0.5), 0 0 80px rgba(59, 130, 246, 0.25), inset 0 1px 0 rgba(255,255,255,0.2)',
            }}
            whileHover={{
              scale: 1.04,
              boxShadow:
                '0 0 56px rgba(139, 92, 246, 0.65), 0 0 100px rgba(59, 130, 246, 0.35), inset 0 1px 0 rgba(255,255,255,0.25)',
            }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          >
            <motion.span
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              initial={{ x: '-100%' }}
              whileHover={{ x: '100%' }}
              transition={{ duration: 0.6, ease: 'easeInOut' }}
            />
            <span className="relative z-10">Enter Nexus</span>
            <ChevronRight
              size={20}
              className="relative z-10 transition-transform duration-300 group-hover:translate-x-1"
            />
          </motion.button>

          <motion.p
            className="mt-4 text-xs tracking-wide text-slate-500"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            Secure executive workspace · No backend changes required
          </motion.p>
        </motion.section>
      </motion.div>
    </div>
  );
}