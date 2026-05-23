import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar, { type NavSection } from './components/layout/Sidebar';
import Header from './components/layout/Header';
import DashboardView from './components/dashboard/DashboardView';
import PropertiesView from './components/properties/PropertiesView';
import ClientsView from './components/clients/ClientsView';
import AnalyticsView from './components/analytics/AnalyticsView';
import SettingsView from './components/settings/SettingsView';
// تصحيح مسار الاستيراد ليتوافق مع هيكل المجلدات
import LandingPage from './components/LandingPage';

const sectionMeta: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: { title: 'Command Center', subtitle: 'Real-time portfolio overview and key performance indicators' },
  properties: { title: 'Properties', subtitle: 'Manage your real estate portfolio and listings' },
  clients: { title: 'CRM Clients', subtitle: 'Track client relationships and engagement pipeline' },
  analytics: { title: 'Analytics', subtitle: 'Live metrics, trends, and performance insights' },
  settings: { title: 'Settings', subtitle: 'Configure platform preferences and integrations' },
};

// لوحة التحكم الأصلية معزولة بالكامل لحماية الـ Hooks وقواعد البيانات
function MainDashboardLayout() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const { title, subtitle } = sectionMeta[activeSection];

  return (
    // تم ترقية الخلفية هنا إلى الـ Deep Obsidian الفاخر بدلاً من bg-slate-50 لحفظ هوية الـ UI
    <div className="flex h-screen bg-[#030712] text-slate-100 overflow-hidden">
      <Sidebar
        active={activeSection}
        onNavigate={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(c => !c)}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={title} subtitle={subtitle} />
        {/* خلفية منطقة المحتوى الرئيسية مدمجة بـ Glassmorphism ناعم */}
        <main className="flex-1 overflow-y-auto bg-[#030712]/40 backdrop-blur-[10px] p-6">
          {activeSection === 'dashboard' && <DashboardView onNavigate={setActiveSection} />}
          {activeSection === 'properties' && <PropertiesView />}
          {activeSection === 'clients' && <ClientsView />}
          {activeSection === 'analytics' && <AnalyticsView />}
          {activeSection === 'settings' && <SettingsView />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  // استخدام الـ State الذكي كبوابة عبور معزولة تماماً عن سيرفر Supabase في البداية
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <AnimatePresence mode="wait">
      {!isAuthenticated ? (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -20 }} // إضافة حركة ارتفاع طفيفة عند الخروج لزيادة الفخامة
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <LandingPage onEnter={() => setIsAuthenticated(true)} />
        </motion.div>
      ) : (
        <motion.div
          key="dashboard"
          className="h-screen"
          initial={{ opacity: 0, scale: 0.98 }} // حركة تمدد ناعمة للوحة التحكم عند الظهور
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <MainDashboardLayout />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
