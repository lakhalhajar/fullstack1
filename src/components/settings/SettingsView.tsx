import { Building2, Users, Database, Shield, Bell } from 'lucide-react';

export default function SettingsView() {
  return (
    <div className="p-6 max-w-3xl space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center">
            <Building2 size={18} className="text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Organization</h3>
            <p className="text-sm text-slate-500">Manage your organization settings</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: 'Organization Name', value: 'Aethelred Estates Group', type: 'text' },
            { label: 'Primary Region', value: 'North America', type: 'text' },
            { label: 'Currency', value: 'USD', type: 'text' },
            { label: 'Fiscal Year Start', value: 'January', type: 'text' },
          ].map(({ label, value, type }) => (
            <div key={label}>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">{label}</label>
              <input type={type} defaultValue={value} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent" />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-slate-700 flex items-center justify-center">
            <Users size={18} className="text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">User Preferences</h3>
            <p className="text-sm text-slate-500">Configure personal preferences</p>
          </div>
        </div>
        <div className="space-y-4">
          {[
            { label: 'Email Notifications', desc: 'Receive alerts for new inquiries and deal updates' },
            { label: 'Weekly Digest', desc: 'Get a weekly summary of portfolio performance' },
            { label: 'Deal Alerts', desc: 'Notify when high-score clients become active' },
          ].map(({ label, desc }) => (
            <div key={label} className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-slate-900">{label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-10 h-6 bg-slate-200 peer-focus:ring-2 peer-focus:ring-amber-400 rounded-full peer peer-checked:after:translate-x-4 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500" />
              </label>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2.5 mb-4">
            <Database size={16} className="text-slate-500" />
            <h3 className="font-semibold text-slate-900 text-sm">Data Management</h3>
          </div>
          <div className="space-y-2.5">
            {['Export Properties CSV', 'Export Clients CSV', 'Export Analytics Report'].map(action => (
              <button key={action} className="w-full text-left text-sm text-slate-600 hover:text-amber-600 hover:bg-amber-50 px-3 py-2 rounded-lg transition-colors font-medium">
                {action}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2.5 mb-4">
            <Shield size={16} className="text-slate-500" />
            <h3 className="font-semibold text-slate-900 text-sm">Security</h3>
          </div>
          <div className="space-y-2.5">
            {['Change Password', 'Two-Factor Authentication', 'API Key Management', 'Audit Logs'].map(action => (
              <button key={action} className="w-full text-left text-sm text-slate-600 hover:text-amber-600 hover:bg-amber-50 px-3 py-2 rounded-lg transition-colors font-medium">
                {action}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="px-5 py-2.5 bg-amber-500 text-slate-900 text-sm font-semibold rounded-lg hover:bg-amber-400 transition-colors shadow-sm">
          Save Changes
        </button>
      </div>
    </div>
  );
}
