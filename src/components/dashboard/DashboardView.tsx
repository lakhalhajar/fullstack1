import { Building2, Users, TrendingUp, DollarSign, ArrowUpRight, Activity } from 'lucide-react';
import { useProperties } from '../../hooks/useProperties';
import { useCrmClients } from '../../hooks/useCrmClients';
import { useAnalytics } from '../../hooks/useAnalytics';
import { PropertyStatusBadge } from '../ui/StatusBadge';
import { ClientStatusBadge } from '../ui/StatusBadge';
import type { NavSection } from '../layout/Sidebar';
// استيراد المكون الزجاجي الفاخر الجديد
import MotionStatCard from '../ui/motionStatCard';

interface DashboardViewProps {
  onNavigate: (section: NavSection) => void;
}

export default function DashboardView({ onNavigate }: DashboardViewProps) {
  const { properties, loading: pLoading } = useProperties();
  const { clients, loading: cLoading } = useCrmClients();
  const { getLatestMetric, getPreviousMetric, loading: aLoading } = useAnalytics();

  const activeProps = properties.filter(p => p.status === 'active').length;
  const pendingProps = properties.filter(p => p.status === 'pending').length;
  const soldProps = properties.filter(p => p.status === 'sold').length;
  const hotClients = clients.filter(c => c.status === 'hot').length;

  const revenue = getLatestMetric('monthly_revenue');
  const prevRevenue = getPreviousMetric('monthly_revenue');
  const revTrend = prevRevenue ? ((revenue - prevRevenue) / prevRevenue) * 100 : 0;

  // الحسابات المسبقة لمؤشر Inquiry Velocity التي أضافها كرسور بشكل آمن
  const inquiryVelocity = getLatestMetric('inquiry_velocity');
  const prevInquiryVelocity = getPreviousMetric('inquiry_velocity');
  const inquiryTrend = prevInquiryVelocity
    ? ((inquiryVelocity - prevInquiryVelocity) / prevInquiryVelocity) * 100
    : 0;

  const fmtCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(n);

  const recentProperties = properties.slice(0, 5);
  const topClients = [...clients].sort((a, b) => b.transaction_score - a.transaction_score).slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      {/* صف كروت الـ KPI المحدث بالكامل إلى الـ Ultra-Luxury Glassmorphism */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <MotionStatCard
          title="Total Properties"
          value={properties.length}
          loading={pLoading}
          sub={`${activeProps} active · ${pendingProps} pending · ${soldProps} sold`}
          icon={Building2}
          color="bg-amber-500"
        />
        <MotionStatCard
          title="CRM Clients"
          value={clients.length}
          loading={cLoading}
          sub={`${hotClients} hot leads in pipeline`}
          icon={Users}
          color="bg-slate-700"
        />
        <MotionStatCard
          title="Monthly Revenue"
          value={revenue}
          loading={aLoading}
          formatValue={(n: number) =>
            new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
              notation: 'compact',
              maximumFractionDigits: 1,
            }).format(n)
          }
          sub="Current month performance"
          icon={DollarSign}
          trend={revTrend}
          color="bg-emerald-500"
        />
        <MotionStatCard
          title="Inquiry Velocity"
          value={inquiryVelocity}
          loading={aLoading}
          formatValue={(n: number) => Math.round(n).toLocaleString('en-US')}
          valueSuffix="/mo"
          sub="Inbound inquiries this month"
          icon={Activity}
          trend={inquiryTrend}
          color="bg-blue-500"
        />
      </div>

      {/* Portfolio Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-4">Portfolio Status</h3>
          <div className="space-y-3">
            {[
              { label: 'Active Listings', count: activeProps, total: properties.length, color: 'bg-emerald-500' },
              { label: 'Pending Deals', count: pendingProps, total: properties.length, color: 'bg-amber-500' },
              { label: 'Sold Properties', count: soldProps, total: properties.length, color: 'bg-slate-400' },
            ].map(({ label, count, total, color }) => (
              <div key={label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-600">{label}</span>
                  <span className="font-semibold text-slate-900">{count}</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${color} rounded-full transition-all duration-700`}
                    style={{ width: total > 0 ? `${(count / total) * 100}%` : '0%' }}
                  />
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => onNavigate('properties')} className="mt-5 w-full text-sm text-amber-600 font-medium hover:text-amber-700 flex items-center justify-center gap-1.5 py-2 rounded-lg hover:bg-amber-50 transition-colors">
            View all properties <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-4">Client Pipeline</h3>
          <div className="space-y-3">
            {[
              { label: 'Hot Leads', count: clients.filter(c => c.status === 'hot').length, total: clients.length, color: 'bg-red-500' },
              { label: 'Warm Leads', count: clients.filter(c => c.status === 'warm').length, total: clients.length, color: 'bg-orange-400' },
              { label: 'Cold Leads', count: clients.filter(c => c.status === 'cold').length, total: clients.length, color: 'bg-blue-400' },
            ].map(({ label, count, total, color }) => (
              <div key={label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-600">{label}</span>
                  <span className="font-semibold text-slate-900">{count}</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${color} rounded-full transition-all duration-700`}
                    style={{ width: total > 0 ? `${(count / total) * 100}%` : '0%' }}
                  />
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => onNavigate('clients')} className="mt-5 w-full text-sm text-amber-600 font-medium hover:text-amber-700 flex items-center justify-center gap-1.5 py-2 rounded-lg hover:bg-amber-50 transition-colors">
            View all clients <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-4">Key Metrics</h3>
          <div className="space-y-4">
            {[
              { label: 'Conversion Rate', value: `${getLatestMetric('conversion_rate').toFixed(1)}%`, icon: TrendingUp, color: 'text-emerald-500' },
              { label: 'Avg Deal Value', value: fmtCurrency(getLatestMetric('avg_deal_value')), icon: DollarSign, color: 'text-amber-500' },
              { label: 'Active Properties', value: `${activeProps} listings`, icon: Building2, color: 'text-blue-500' },
              { label: 'Portfolio Value', value: fmtCurrency(properties.filter(p => p.status !== 'sold').reduce((s, p) => s + p.price, 0)), icon: Activity, color: 'text-slate-500' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Icon size={15} className={color} />
                  <span className="text-sm text-slate-600">{label}</span>
                </div>
                <span className="text-sm font-semibold text-slate-900">{aLoading ? '—' : value}</span>
              </div>
            ))}
          </div>
          <button onClick={() => onNavigate('analytics')} className="mt-5 w-full text-sm text-amber-600 font-medium hover:text-amber-700 flex items-center justify-center gap-1.5 py-2 rounded-lg hover:bg-amber-50 transition-colors">
            Full analytics <ArrowUpRight size={14} />
          </button>
        </div>
      </div>

      {/* Recent Properties + Top Clients */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Recent Properties</h3>
            <button onClick={() => onNavigate('properties')} className="text-xs text-amber-600 font-medium hover:text-amber-700 flex items-center gap-1">
              View all <ArrowUpRight size={12} />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {pLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-5 py-3.5 flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg animate-pulse flex-shrink-0" />
                  <div className="flex-1 space-y-1.5"><div className="w-36 h-3 bg-slate-100 rounded animate-pulse" /><div className="w-24 h-2.5 bg-slate-100 rounded animate-pulse" /></div>
                  <div className="w-14 h-5 bg-slate-100 rounded-full animate-pulse" />
                </div>
              ))
            ) : recentProperties.map(p => (
              <div key={p.id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-slate-50/50 transition-colors">
                <img
                  src={p.image_url || 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=100'}
                  alt={p.name}
                  className="w-10 h-10 rounded-lg object-cover flex-shrink-0 bg-slate-100"
                  onError={e => { (e.target as HTMLImageElement).src = 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=100'; }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{p.name}</p>
                  <p className="text-xs text-slate-500 truncate">{p.location}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <PropertyStatusBadge status={p.status} />
                  <span className="text-xs text-slate-500">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(p.price)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Top Clients by Score</h3>
            <button onClick={() => onNavigate('clients')} className="text-xs text-amber-600 font-medium hover:text-amber-700 flex items-center gap-1">
              View all <ArrowUpRight size={12} />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {cLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-5 py-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 bg-slate-100 rounded-full animate-pulse flex-shrink-0" />
                  <div className="flex-1 space-y-1.5"><div className="w-32 h-3 bg-slate-100 rounded animate-pulse" /><div className="w-40 h-2.5 bg-slate-100 rounded animate-pulse" /></div>
                  <div className="w-14 h-5 bg-slate-100 rounded-full animate-pulse" />
                </div>
              ))
            ) : topClients.map(c => {
              const initials = c.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
              return (
                <div key={c.id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-slate-50/50 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-white">{initials}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{c.name}</p>
                    <p className="text-xs text-slate-500 truncate">{c.interest || c.email}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <ClientStatusBadge status={c.status} />
                    <span className="text-xs font-semibold text-slate-600">{c.transaction_score}/100</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
