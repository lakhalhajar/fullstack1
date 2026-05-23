import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Users, Filter, TrendingUp, RefreshCw } from 'lucide-react';
import { useCrmClients } from '../../hooks/useCrmClients';
import { ClientStatusBadge } from '../ui/StatusBadge';
import Modal from '../ui/Modal';
import ConfirmDialog from '../ui/ConfirmDialog';
import ClientForm from './ClientForm';
import type { CrmClient, CrmClientInsert, ClientStatus } from '../../types/database';

const formatBudget = (n: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
    notation: 'compact',
  }).format(n);

const glassCard =
  'rounded-xl border border-white/[0.05] bg-white/[0.02] backdrop-blur-md shadow-[0_0_24px_rgba(139,92,246,0.08)]';

const glassInput =
  'w-full rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 backdrop-blur-md transition-all focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400/30';

const rowEase = [0.22, 1, 0.36, 1] as const;

function ScoreBar({ score }: { score: number }) {
  const color =
    score >= 75 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-500' : 'bg-slate-600';

  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: rowEase }}
        />
      </div>
      <span className="w-6 text-right text-xs font-semibold text-amber-300">{score}</span>
    </div>
  );
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word: string) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function ClientsView() {
  const { clients, loading, createClient, updateClient, deleteClient } = useCrmClients();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ClientStatus | 'all'>('all');
  const [sortField, setSortField] = useState<'transaction_score' | 'budget' | 'name'>('transaction_score');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CrmClient | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CrmClient | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);
  const PER_PAGE = 8;

  const filtered = useMemo(() => {
    let r = clients;
    if (search) {
      r = r.filter(
        (client: CrmClient) =>
          client.name.toLowerCase().includes(search.toLowerCase()) ||
          client.email.toLowerCase().includes(search.toLowerCase()) ||
          client.interest.toLowerCase().includes(search.toLowerCase()),
      );
    }
    if (statusFilter !== 'all') {
      r = r.filter((client: CrmClient) => client.status === statusFilter);
    }
    r = [...r].sort((a: CrmClient, b: CrmClient) => {
      if (sortField === 'transaction_score') return b.transaction_score - a.transaction_score;
      if (sortField === 'budget') return b.budget - a.budget;
      return a.name.localeCompare(b.name);
    });
    return r;
  }, [clients, search, statusFilter, sortField]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleSubmit = async (data: CrmClientInsert) => {
    setSubmitting(true);
    if (editing) await updateClient(editing.id, data);
    else await createClient(data);
    setSubmitting(false);
    setModalOpen(false);
    setEditing(null);
  };

  const handleEdit = (client: CrmClient) => {
    setEditing(client);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (deleteTarget) {
      await deleteClient(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  const handleStatusUpdate = async (client: CrmClient, nextStatus: ClientStatus) => {
    if (nextStatus === client.status) return;
    setStatusUpdatingId(client.id);
    await updateClient(client.id, { status: nextStatus });
    setStatusUpdatingId(null);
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
              placeholder="Search clients..."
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
                setStatusFilter(e.target.value as ClientStatus | 'all');
                setPage(1);
              }}
              className={`${glassInput} w-auto`}
            >
              <option value="all" className="bg-gray-950 text-slate-200">
                All Status
              </option>
              <option value="hot" className="bg-gray-950 text-slate-200">
                Hot
              </option>
              <option value="warm" className="bg-gray-950 text-slate-200">
                Warm
              </option>
              <option value="cold" className="bg-gray-950 text-slate-200">
                Cold
              </option>
            </select>
          </div>
          <select
            value={sortField}
            onChange={e => setSortField(e.target.value as typeof sortField)}
            className={`${glassInput} w-auto`}
          >
            <option value="transaction_score" className="bg-gray-950 text-slate-200">
              Sort: Score
            </option>
            <option value="budget" className="bg-gray-950 text-slate-200">
              Sort: Budget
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
          Add Client
        </motion.button>
      </div>

      {/* CRM data table */}
      <div className={`${glassCard} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.03]">
                <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Client
                </th>
                <th className="hidden px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 md:table-cell">
                  Interest
                </th>
                <th className="hidden px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 sm:table-cell">
                  Budget
                </th>
                <th className="hidden px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 lg:table-cell">
                  Score
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                Array.from({ length: 5 }).map((_: unknown, i: number) => (
                  <tr key={i}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 animate-pulse rounded-full bg-white/[0.06]" />
                        <div className="space-y-2">
                          <div className="h-3 w-32 animate-pulse rounded bg-white/[0.06]" />
                          <div className="h-2.5 w-40 animate-pulse rounded bg-white/[0.06]" />
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-4 md:table-cell">
                      <div className="h-3 w-24 animate-pulse rounded bg-white/[0.06]" />
                    </td>
                    <td className="hidden px-4 py-4 sm:table-cell">
                      <div className="h-3 w-20 animate-pulse rounded bg-white/[0.06]" />
                    </td>
                    <td className="hidden px-4 py-4 lg:table-cell">
                      <div className="h-3 w-24 animate-pulse rounded bg-white/[0.06]" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-5 w-16 animate-pulse rounded-full bg-white/[0.06]" />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <div className="h-8 w-8 animate-pulse rounded-lg bg-white/[0.06]" />
                        <div className="h-8 w-8 animate-pulse rounded-lg bg-white/[0.06]" />
                        <div className="h-8 w-8 animate-pulse rounded-lg bg-white/[0.06]" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-500">
                    <Users size={32} className="mx-auto mb-3 text-amber-400/30" />
                    <p className="text-sm text-slate-400">No clients found</p>
                  </td>
                </tr>
              ) : (
                paginated.map((client: CrmClient, index: number) => {
                  const initials = getInitials(client.name);
                  const isUpdating = statusUpdatingId === client.id;

                  return (
                    <motion.tr
                      key={client.id}
                      className="group transition-colors hover:bg-white/[0.03]"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: index * 0.06,
                        duration: 0.45,
                        ease: rowEase,
                      }}
                      whileHover={{
                        backgroundColor: 'rgba(255,255,255,0.04)',
                      }}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-amber-500/20 bg-gradient-to-br from-slate-800 to-slate-900 shadow-[0_0_16px_rgba(245,158,11,0.15)]">
                            <span className="text-xs font-bold text-amber-100">{initials}</span>
                          </div>
                          <div>
                            <p className="font-medium text-white">{client.name}</p>
                            <p className="text-xs text-slate-400">{client.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden max-w-[180px] px-4 py-4 text-sm text-slate-300 md:table-cell">
                        <span className="block truncate">{client.interest || '—'}</span>
                      </td>
                      <td className="hidden px-4 py-4 text-sm font-semibold text-amber-300 sm:table-cell">
                        {formatBudget(client.budget)}
                      </td>
                      <td className="hidden px-4 py-4 lg:table-cell">
                        <ScoreBar score={client.transaction_score} />
                      </td>
                      <td className="px-4 py-4">
                        <ClientStatusBadge status={client.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <motion.button
                            type="button"
                            onClick={() => handleEdit(client)}
                            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-amber-500/10 hover:text-amber-400"
                            title="Edit"
                            whileHover={{ scale: 1.1, y: -1 }}
                            whileTap={{ scale: 0.92 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                          >
                            <Edit2 size={15} />
                          </motion.button>

                          <div className="relative" title="Update Status">
                            <motion.select
                              value={client.status}
                              disabled={isUpdating}
                              onChange={e =>
                                handleStatusUpdate(client, e.target.value as ClientStatus)
                              }
                              className="cursor-pointer appearance-none rounded-lg border border-white/[0.08] bg-white/[0.04] py-2 pl-2 pr-7 text-xs font-medium text-slate-300 backdrop-blur-md transition-all hover:border-amber-400/30 hover:text-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400/40 disabled:opacity-50"
                              whileHover={{ scale: 1.05 }}
                              whileFocus={{ scale: 1.05, boxShadow: '0 0 0 2px rgba(245,158,11,0.2)' }}
                              whileTap={{ scale: 0.96 }}
                            >
                              <option value="hot" className="bg-gray-950 text-slate-200">
                                Hot
                              </option>
                              <option value="warm" className="bg-gray-950 text-slate-200">
                                Warm
                              </option>
                              <option value="cold" className="bg-gray-950 text-slate-200">
                                Cold
                              </option>
                            </motion.select>
                            <RefreshCw
                              size={11}
                              className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 ${
                                isUpdating ? 'animate-spin text-amber-400' : ''
                              }`}
                            />
                          </div>

                          <motion.button
                            type="button"
                            onClick={() => setDeleteTarget(client)}
                            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                            title="Delete"
                            whileHover={{ scale: 1.1, y: -1 }}
                            whileTap={{ scale: 0.92 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                          >
                            <Trash2 size={15} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {!loading && filtered.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-white/[0.06] px-5 py-3.5 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <span>{filtered.length} clients total</span>
              <div className="flex gap-2">
                {(['hot', 'warm', 'cold'] as ClientStatus[]).map((s: ClientStatus) => (
                  <span key={s} className="text-xs text-slate-500">
                    {clients.filter((c: CrmClient) => c.status === s).length} {s}
                  </span>
                ))}
              </div>
            </div>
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

      {/* Interaction tracking legend */}
      <div
        className={`${glassCard} flex flex-wrap items-center gap-4 px-4 py-3 text-xs text-slate-400 sm:gap-6`}
      >
        <div className="flex items-center gap-1.5 text-slate-300">
          <TrendingUp size={12} className="text-amber-400" />
          <span>Transaction Score</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
          75–100 High
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
          50–74 Medium
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-slate-500" />
          0–49 Low
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? 'Edit Client' : 'Add New Client'}
        size="md"
        variant="dark"
      >
        <ClientForm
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
        title="Delete Client"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
