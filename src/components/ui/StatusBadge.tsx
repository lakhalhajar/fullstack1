import type { PropertyStatus, ClientStatus } from '../../types/database';

interface PropertyStatusBadgeProps { status: PropertyStatus; }
interface ClientStatusBadgeProps { status: ClientStatus; }

export function PropertyStatusBadge({ status }: PropertyStatusBadgeProps) {
  const map: Record<PropertyStatus, { label: string; class: string }> = {
    active: { label: 'Active', class: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
    pending: { label: 'Pending', class: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200' },
    sold: { label: 'Sold', class: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200' },
  };
  const { label, class: cls } = map[status] ?? map.active;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {label}
    </span>
  );
}

export function ClientStatusBadge({ status }: ClientStatusBadgeProps) {
  const map: Record<ClientStatus, { label: string; class: string; dot: string }> = {
    hot: { label: 'Hot', class: 'bg-red-50 text-red-700 ring-1 ring-red-200', dot: 'bg-red-500' },
    warm: { label: 'Warm', class: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200', dot: 'bg-orange-500' },
    cold: { label: 'Cold', class: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200', dot: 'bg-blue-400' },
  };
  const { label, class: cls, dot } = map[status] ?? map.warm;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
