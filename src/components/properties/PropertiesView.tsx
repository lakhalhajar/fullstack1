import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
// 🛠️ تم إصلاح الاستيراد هنا ليعرض أيقونة التعديل (القلم) بدلاً من بطاقة الائتمان
import { Plus, Search, Edit2, Trash2, MapPin, DollarSign, Home, Filter } from 'lucide-react';
import { useProperties } from '../../hooks/useProperties';
import { PropertyStatusBadge } from '../ui/StatusBadge';
import Modal from '../ui/Modal';
import ConfirmDialog from '../ui/ConfirmDialog';
import PropertyForm from './PropertyForm';
import type { Property, PropertyInsert, PropertySpecifications, PropertyStatus } from '../../types/database';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0, notation: 'compact' }).format(n);

const glassCard =
  'rounded-xl border border-white/[0.05] bg-white/[0.02] backdrop-blur-md shadow-[0_0_24px_rgba(139,92,246,0.08)]';

const glassInput =
  'w-full rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 backdrop-blur-md transition-all focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400/30';

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.05 },
  },
};

const rowVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

function formatSpecs(spec: PropertySpecifications): string {
  const parts: string[] = [];
  if (spec.bedrooms != null) parts.push(`${spec.bedrooms} bd`);
  if (spec.bathrooms != null) parts.push(`${spec.bathrooms} ba`);
  if (spec.area_sqft != null) parts.push(`${spec.area_sqft.toLocaleString('en-US')} sqft`);
  return parts.join(' · ') || '—';
}

export default function PropertiesView() {
  const { properties, loading, createProperty, updateProperty, deleteProperty } = useProperties();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<PropertyStatus | 'all'>('all');
  const [sortField, setSortField] = useState<'price' | 'name' | 'created_at'>('created_at');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const PER_PAGE = 8;

  const filtered = useMemo(() => {
    let r = properties;
    if (search) {
      r = r.filter(
        (property: Property) =>
          property.name.toLowerCase().includes(search.toLowerCase()) ||
          property.location.toLowerCase().includes(search.toLowerCase()),
      );
    }
    if (statusFilter !== 'all') r = r.filter((property: Property) => property.status === statusFilter);
    r = [...r].sort((a: Property, b: Property) => {
      if (sortField === 'price') return b.price - a.price;
      if (sortField === 'name') return a.name.localeCompare(b.name);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
    return r;
  }, [properties, search, statusFilter, sortField]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleSubmit = async (data: PropertyInsert) => {
    setSubmitting(true);
    if (editing) await updateProperty(editing.id, data);
    else await createProperty(data);
    setSubmitting(false);
    setModalOpen(false);
    setEditing(null);
  };

  const handleEdit = (p: Property) => {
    setEditing(p);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (deleteTarget) {
      await deleteProperty(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="min-h-full space-y-5 p-6" style={{ backgroundColor: '#030712' }}>
      {/* Toolbar */}
      <div className={`${glassCard} flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center`}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search properties..."
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className={`${glassInput} w-56 pl-8`}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Filter size={14} className="text-amber-400/80" />
            <select
              value={statusFilter}
              onChange={e => {
                setStatusFilter(e.target.value as PropertyStatus | 'all');
                setPage(1);
              }}
              className={`${glassInput} w-auto cursor-pointer`}
            >
              <option value="all" className="bg-gray-950 text-slate-200">
                All Status
              </option>
              <option value="active" className="bg-gray-950 text-slate-200">
                Active
              </option>
              <option value="pending" className="bg-gray-950 text-slate-200">
                Pending
              </option>
              <option value="sold" className="bg-gray-950 text-slate-200">
                Sold
              </option>
            </select>
          </div>
          <select
            value={sortField}
            onChange={e => setSortField(e.target.value as typeof sortField)}
            className={`${glassInput} w-auto cursor-pointer`}
          >
            <option value="created_at" className="bg-gray-950 text-slate-200">
              Sort: Newest
            </option>
            <option value="price" className="bg-gray-950 text-slate-200">
              Sort: Price
            </option>
            <option value="name" className="bg-gray-950 text-slate-200">
              Sort: Name
            </option>
          </select>
        </div>
        <motion.button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="flex flex-shrink-0 items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 shadow-[0_0_24px_rgba(245,158,11,0.35)]"
          whileHover={{ scale: 1.03, boxShadow: '0 0 32px rgba(245, 158, 11, 0.45)' }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
        >
          <Plus size={16} />
          Add Property
        </motion.button>
      </div>

      {/* Property grid */}
      <div className={`${glassCard} overflow-hidden p-4`}>
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-2">
            {Array.from({ length: 4 }).map((_: unknown, i: number) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-xl border border-white/[0.05] bg-white/[0.03]"
              />
            ))}
          </div>
        ) : paginated.length === 0 ? (
          <div className="py-20 text-center text-slate-500">
            <Home size={36} className="mx-auto mb-3 text-amber-400/40" />
            <p className="text-sm text-slate-400">No properties found</p>
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
            variants={listVariants}
            initial="hidden"
            animate="visible"
            key={`${page}-${statusFilter}-${search}-${sortField}`}
          >
            {paginated.map((property: Property) => (
              <motion.article
                key={property.id}
                variants={rowVariants}
                className={`group flex flex-col gap-4 rounded-xl border border-white/[0.05] bg-white/[0.02] p-4 backdrop-blur-md sm:flex-row sm:items-center`}
                whileHover={{
                  y: -4,
                  scale: 1.01,
                  boxShadow: '0 12px 40px rgba(0,0,0,0.35), 0 0 28px rgba(139,92,246,0.12)',
                  borderColor: 'rgba(255,255,255,0.12)',
                }}
                transition={{ type: 'spring', stiffness: 380, damping: 26 }}
              >
                <img
                  src={
                    property.image_url ||
                    'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=200'
                  }
                  alt={property.name}
                  className="h-24 w-full flex-shrink-0 rounded-lg object-cover bg-white/[0.04] sm:h-20 sm:w-28"
                  onError={e => {
                    (e.target as HTMLImageElement).src =
                      'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=200';
                  }}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold leading-snug text-white">{property.name}</p>
                      <p className="mt-0.5 text-xs text-amber-400/90">
                        {property.specifications.type ?? 'Property'}
                      </p>
                    </div>
                    <PropertyStatusBadge status={property.status} />
                  </div>

                  <div className="mt-2 flex items-center gap-1.5 text-slate-300">
                    <MapPin size={13} className="flex-shrink-0 text-slate-500" />
                    <span className="truncate text-sm">{property.location}</span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
                    <span className="flex items-center gap-1 font-semibold text-amber-300">
                      <DollarSign size={13} className="text-amber-500/80" />
                      {formatPrice(property.price)}
                    </span>
                    <span className="text-xs text-slate-400">{formatSpecs(property.specifications)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 sm:flex-col sm:justify-center">
                  <motion.button
                    type="button"
                    onClick={() => handleEdit(property)}
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-amber-500/10 hover:text-amber-400"
                    title="Edit"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                  >
                    <Edit2 size={15} />
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => setDeleteTarget(property)}
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                    title="Delete"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                  >
                    <Trash2 size={15} />
                  </motion.button>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-4 text-sm text-slate-400">
            <span>{filtered.length} properties total</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Prev
              </button>
              <span className="px-3 py-1.5 text-xs text-slate-300">
                {page} / {pages}
              </span>
              <button
                type="button"
                disabled={page === pages}
                onClick={() => setPage(p => p + 1)}
                className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? 'Edit Property' : 'Add New Property'}
        size="lg"
        variant="dark"
      >
        <PropertyForm
          initial={editing ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          loading={submitting}
        />
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Property"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
