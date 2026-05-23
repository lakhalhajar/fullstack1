import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { CrmClient, CrmClientInsert, ClientStatus } from '../../types/database';

interface ClientFormProps {
  initial?: CrmClient;
  onSubmit: (data: CrmClientInsert) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const glassField =
  'w-full rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 backdrop-blur-md transition-all focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400/40';

const labelClass = 'mb-1.5 block text-sm font-medium text-slate-300';

export default function ClientForm({ initial, onSubmit, onCancel, loading }: ClientFormProps) {
  const [form, setForm] = useState<CrmClientInsert>({
    name: initial?.name ?? '',
    email: initial?.email ?? '',
    interest: initial?.interest ?? '',
    budget: initial?.budget ?? 0,
    transaction_score: initial?.transaction_score ?? 50, // القيمة الافتراضية الأصلية 50
    status: initial?.status ?? 'warm',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CrmClientInsert, string>>>({});

  useEffect(() => {
    if (initial) {
      setForm({
        name: initial.name,
        email: initial.email,
        interest: initial.interest,
        budget: initial.budget,
        transaction_score: initial.transaction_score,
        status: initial.status,
      });
    }
  }, [initial]);

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) {
      e.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Invalid email format';
    }
    if (form.budget <= 0) e.budget = 'Budget must be greater than 0'; // الحفاظ على شرط أكبر من صفر
    if (form.transaction_score < 0 || form.transaction_score > 100) {
      e.transaction_score = 'Score must be 0-100';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit(form);
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="space-y-5"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Full Name */}
        <div>
          <label className={labelClass}>Full Name *</label>
          <motion.input
            type="text"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className={`${glassField} ${errors.name ? 'border-red-400/60 focus:ring-red-400/40' : ''}`}
            placeholder="e.g. Alexander Whitmore"
            whileFocus={{ scale: 1.01, boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.15)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          />
          {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
        </div>

        {/* Email Address */}
        <div>
          <label className={labelClass}>Email Address *</label>
          <motion.input
            type="email"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            className={`${glassField} ${errors.email ? 'border-red-400/60 focus:ring-red-400/40' : ''}`}
            placeholder="client@company.com"
            whileFocus={{ scale: 1.01, boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.15)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          />
          {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
        </div>

        {/* Interest / Focus Areas */}
        <div className="sm:col-span-2">
          <label className={labelClass}>Interest / Focus Areas</label>
          <motion.input
            type="text"
            value={form.interest}
            onChange={e => setForm(f => ({ ...f, interest: e.target.value }))}
            className={glassField}
            placeholder="e.g. Luxury Penthouses, Manhattan"
            whileFocus={{ scale: 1.01, boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.15)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          />
        </div>

        {/* Budget (USD) */}
        <div>
          <label className={labelClass}>Budget (USD) *</label>
          <motion.input
            type="number"
            value={form.budget}
            onChange={e => setForm(f => ({ ...f, budget: parseFloat(e.target.value) || 0 }))}
            className={`${glassField} ${errors.budget ? 'border-red-400/60 focus:ring-red-400/40' : ''}`}
            min={0}
            whileFocus={{ scale: 1.01, boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.15)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          />
          {errors.budget && <p className="mt-1 text-xs text-red-400">{errors.budget}</p>}
        </div>

        {/* Engagement Status */}
        <div>
          <label className={labelClass}>Engagement Status</label>
          <motion.select
            value={form.status}
            onChange={e => setForm(f => ({ ...f, status: e.target.value as ClientStatus }))}
            className={glassField}
            whileFocus={{ scale: 1.01, boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.15)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          >
            <option value="hot" className="bg-slate-950 text-slate-200">Hot</option>
            <option value="warm" className="bg-slate-950 text-slate-200">Warm</option>
            <option value="cold" className="bg-slate-950 text-slate-200">Cold</option>
          </motion.select>
        </div>

        {/* Transaction Score (شريط السحب الأفقي المطور نيونياً) */}
        <div className="sm:col-span-2">
          <label className={labelClass}>
            Transaction Score:{' '}
            <span className="font-bold text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]">
              {form.transaction_score}
            </span>
          </label>
          <div className="relative flex items-center pt-2">
            <input
              type="range"
              min={0}
              max={100}
              value={form.transaction_score}
              onChange={e => setForm(f => ({ ...f, transaction_score: parseInt(e.target.value) }))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.08] accent-amber-500 outline-none transition-all focus:outline-none"
              style={{
                background: `linear-gradient(to right, rgba(245, 158, 11, 0.6) 0%, rgba(245, 158, 11, 0.6) ${form.transaction_score}%, rgba(255, 255, 255, 0.08) ${form.transaction_score}%, rgba(255, 255, 255, 0.08) 100%)`,
              }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] font-medium tracking-wide text-slate-500">
            <span>0 — Low</span>
            <span>50 — Medium</span>
            <span>100 — High</span>
          </div>
          {errors.transaction_score && <p className="mt-1 text-xs text-red-400">{errors.transaction_score}</p>}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 border-t border-white/[0.06] pt-3">
        <motion.button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-300 backdrop-blur-md hover:bg-white/[0.08] transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Cancel
        </motion.button>

        <motion.button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-[0_0_24px_rgba(245,158,11,0.35)] disabled:opacity-60 disabled:cursor-not-allowed"
          whileHover={{ scale: loading ? 1 : 1.03, boxShadow: loading ? 'none' : '0 0 32px rgba(245, 158, 11, 0.45)' }}
          whileTap={{ scale: loading ? 1 : 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        >
          {loading ? 'Saving...' : initial ? 'Update Client' : 'Add Client'}
        </motion.button>
      </div>
    </motion.form>
  );
}
