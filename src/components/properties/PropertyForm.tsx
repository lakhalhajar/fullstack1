import { useState, useEffect } from 'react';
import { motion } from 'framer-motion'; // أو 'framer-motion' حسب نسخة مشروعك
import type { Property, PropertyInsert, PropertyStatus } from '../../types/database';

interface PropertyFormProps {
  initial?: Property;
  onSubmit: (data: PropertyInsert) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const defaultSpec = { 
  bedrooms: 3, 
  bathrooms: 2, 
  area_sqft: 2000, 
  type: 'Residential', 
  year_built: 2020, 
  garage: false, 
  pool: false 
};

// فئات التصميم الموحدة للنمط الزجاجي الداكن الفاخر
const glassField =
  'w-full rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 backdrop-blur-md transition-all focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400/40';

const labelClass = 'mb-1.5 block text-sm font-medium text-slate-300';

export default function PropertyForm({ initial, onSubmit, onCancel, loading }: PropertyFormProps) {
  const [form, setForm] = useState<PropertyInsert>({
    name: initial?.name ?? '',
    location: initial?.location ?? '',
    price: initial?.price ?? 0,
    status: initial?.status ?? 'active',
    image_url: initial?.image_url ?? '',
    specifications: initial?.specifications ?? defaultSpec,
  });
  
  const [errors, setErrors] = useState<Partial<Record<keyof PropertyInsert, string>>>({});

  useEffect(() => {
    if (initial) {
      setForm({
        name: initial.name,
        location: initial.location,
        price: initial.price,
        status: initial.status,
        image_url: initial.image_url,
        specifications: initial.specifications,
      });
    }
  }, [initial]);

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.location.trim()) e.location = 'Location is required';
    if (form.price <= 0) e.price = 'Price must be greater than 0';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit(form);
  };

  const setSpec = (key: string, value: string | number | boolean) => {
    setForm(f => ({ ...f, specifications: { ...f.specifications, [key]: value } }));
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
        {/* حقل اسم العقار */}
        <div className="sm:col-span-2">
          <label className={labelClass}>Property Name *</label>
          <motion.input
            type="text"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className={`${glassField} ${errors.name ? 'border-red-400/60 focus:ring-red-400/40' : ''}`}
            placeholder="e.g. The Harrington Tower"
            whileFocus={{ scale: 1.01, boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.15)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          />
          {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
        </div>

        {/* حقل الموقع الجغرافي */}
        <div>
          <label className={labelClass}>Location *</label>
          <motion.input
            type="text"
            value={form.location}
            onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
            className={`${glassField} ${errors.location ? 'border-red-400/60 focus:ring-red-400/40' : ''}`}
            placeholder="e.g. Manhattan, New York"
            whileFocus={{ scale: 1.01, boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.15)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          />
          {errors.location && <p className="mt-1 text-xs text-red-400">{errors.location}</p>}
        </div>

        {/* حقل السعر */}
        <div>
          <label className={labelClass}>Price (USD) *</label>
          <motion.input
            type="number"
            value={form.price}
            onChange={e => setForm(f => ({ ...f, price: parseFloat(e.target.value) || 0 }))}
            className={`${glassField} ${errors.price ? 'border-red-400/60 focus:ring-red-400/40' : ''}`}
            min={0}
            whileFocus={{ scale: 1.01, boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.15)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          />
          {errors.price && <p className="mt-1 text-xs text-red-400">{errors.price}</p>}
        </div>

        {/* قائمة الحالة المنسدلة */}
        <div>
          <label className={labelClass}>Status</label>
          <motion.select
            value={form.status}
            onChange={e => setForm(f => ({ ...f, status: e.target.value as PropertyStatus }))}
            className={glassField}
            whileFocus={{ scale: 1.01, boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.15)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          >
            <option value="active" className="bg-slate-950 text-slate-200">Active</option>
            <option value="pending" className="bg-slate-950 text-slate-200">Pending</option>
            <option value="sold" className="bg-slate-950 text-slate-200">Sold</option>
          </motion.select>
        </div>

        {/* حقل نوع العقار */}
        <div>
          <label className={labelClass}>Property Type</label>
          <motion.input
            type="text"
            value={(form.specifications as { type?: string }).type ?? ''}
            onChange={e => setSpec('type', e.target.value)}
            className={glassField}
            placeholder="e.g. Penthouse, Villa, Condo"
            whileFocus={{ scale: 1.01, boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.15)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          />
        </div>

        {/* حقل رابط الصورة */}
        <div className="sm:col-span-2">
          <label className={labelClass}>Image URL</label>
          <motion.input
            type="url"
            value={form.image_url}
            onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
            className={glassField}
            placeholder="https://..."
            whileFocus={{ scale: 1.01, boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.15)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          />
        </div>
      </div>

      {/* قسم الخصائص الهندسية الفرعية (Specifications) */}
      <div className="border-t border-white/[0.06] pt-4">
        <p className="mb-3 text-sm font-medium text-amber-400/90">Specifications</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {(
            [
              { key: 'bedrooms', label: 'Bedrooms' },
              { key: 'bathrooms', label: 'Bathrooms' },
              { key: 'area_sqft', label: 'Area (sqft)' },
              { key: 'floors', label: 'Floors' },
              { key: 'year_built', label: 'Year Built' },
            ] as const
          ).map(field => (
            <div key={field.key}>
              <label className="mb-1 block text-xs font-medium text-slate-400">{field.label}</label>
              <motion.input
                type="number"
                value={(form.specifications as Record<string, string | number | boolean>)[field.key] as number ?? ''}
                onChange={e => setSpec(field.key, parseInt(e.target.value) || 0)}
                className={glassField}
                min={0}
                whileFocus={{ scale: 1.01, boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.12)' }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              />
            </div>
          ))}

          {/* خانات الاختيار (Checkboxes) للميزات الإضافية */}
          <div className="flex flex-col justify-center gap-2 pl-2">
            <label className="block text-xs font-medium text-slate-400">Features</label>
            
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={(form.specifications as { garage?: boolean }).garage ?? false}
                onChange={e => setSpec('garage', e.target.checked)}
                className="rounded border-white/[0.15] bg-white/[0.05] text-amber-500 focus:ring-amber-500/50 w-4 h-4 transition-colors"
              />
              Garage
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={(form.specifications as { pool?: boolean }).pool ?? false}
                onChange={e => setSpec('pool', e.target.checked)}
                className="rounded border-white/[0.15] bg-white/[0.05] text-amber-500 focus:ring-amber-500/50 w-4 h-4 transition-colors"
              />
              Pool
            </label>
          </div>
        </div>
      </div>

      {/* أزرار التحكم السفلية المتناسقة مع الـ Modal الزجاجي */}
      <div className="flex justify-end gap-3 pt-2">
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
          className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-[0_0_24px_rgba(245,158,11,0.3)] disabled:opacity-60 disabled:cursor-not-allowed"
          whileHover={{ scale: loading ? 1 : 1.03 }}
          whileTap={{ scale: loading ? 1 : 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        >
          {loading ? 'Saving...' : initial ? 'Update Property' : 'Create Property'}
        </motion.button>
      </div>
    </motion.form>
  );
}
