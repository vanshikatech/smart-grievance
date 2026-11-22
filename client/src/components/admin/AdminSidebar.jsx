import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  UserCheck,
  Building2,
  AlertTriangle,
  BarChart3,
  Users,
  Shield,
  ArrowLeftRight,
  Clock,
  CheckCircle2,
  FileSpreadsheet
} from 'lucide-react';

export default function AdminSidebar({
  activeTab,
  onSelectTab,
  onSwitchPortal,
  isOpen,
  onClose,
  stats = {}
}) {
  const navItems = [
    {
      id: 'overview',
      label: 'Dashboard Overview',
      subtitle: 'Key Metrics & Analytics',
      icon: LayoutDashboard,
      badge: stats.overdueComplaints > 0 ? `${stats.overdueComplaints} Overdue` : null,
      badgeColor: 'bg-red-500/20 text-red-300 font-bold'
    },
    {
      id: 'complaints',
      label: 'Complaint Management',
      subtitle: 'Triage, Assign & Track',
      icon: ClipboardList,
      badge: stats.totalComplaints ? `${stats.totalComplaints}` : null,
      badgeColor: 'bg-blue-500/20 text-blue-200'
    },
    {
      id: 'officers',
      label: 'Officer Management',
      subtitle: 'Workload & Performance',
      icon: UserCheck,
      badge: stats.activeOfficersCount ? `${stats.activeOfficersCount} Active` : null,
      badgeColor: 'bg-emerald-500/20 text-emerald-200'
    },
    {
      id: 'departments',
      label: 'Department Management',
      subtitle: 'Nodal Officers & SLAs',
      icon: Building2,
      badge: stats.totalDepartments ? `${stats.totalDepartments} Depts` : null,
      badgeColor: 'bg-slate-500/20 text-slate-200'
    },
    {
      id: 'escalations',
      label: 'Escalation Management',
      subtitle: 'SLA Watchdog & Higher Alerts',
      icon: AlertTriangle,
      badge: stats.escalatedComplaints > 0 ? `${stats.escalatedComplaints} Active` : null,
      badgeColor: 'bg-amber-500/20 text-amber-200 font-bold'
    },
    {
      id: 'reports',
      label: 'Reports & Analytics',
      subtitle: 'Daily, Weekly, Monthly',
      icon: BarChart3,
      badge: 'Export',
      badgeColor: 'bg-purple-500/20 text-purple-200'
    },
    {
      id: 'citizens',
      label: 'Citizen Registry',
      subtitle: 'Verified Grievance Filers',
      icon: Users,
      badge: stats.totalCitizens ? `${stats.totalCitizens}` : null,
      badgeColor: 'bg-slate-500/20 text-slate-300'
    }
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden backdrop-blur-xs"
        />
      )}

      <aside className={`fixed lg:static top-16 bottom-0 left-0 z-40 w-72 bg-[#0B2545] text-white border-r border-blue-900/40 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-4 space-y-5 overflow-y-auto">
          {/* Nodal Officer Authority Badge */}
          <div className="p-3.5 bg-gradient-to-br from-[#134074] to-[#0A192F] rounded-xl border border-blue-400/20 shadow-md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-blue-300 flex items-center gap-1">
                <Shield className="w-3 h-3 text-amber-400" /> Apex Administration
              </span>
              <span className="flex items-center gap-1 text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded-full border border-emerald-400/30">
                <CheckCircle2 className="w-2.5 h-2.5" /> Tier 2 Nodal
              </span>
            </div>
            <div className="font-bold text-sm text-white flex items-center gap-2">
              <span>Er. Rameshwar Meena</span>
            </div>
            <p className="text-[11px] text-blue-200 mt-0.5">
              Chief Nodal Officer & Zonal Administrator
            </p>
            <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
              <span className="text-slate-400">Jurisdiction:</span>
              <strong className="text-white">Ward 42 & South Circle</strong>
            </div>
          </div>

          {/* Quick Portal Switcher */}
          <button
            onClick={onSwitchPortal}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 text-blue-100 border border-white/15 transition group shadow-2xs"
            title="Switch back to citizen view"
          >
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-180 transition-transform duration-300" />
              <span>Switch to Citizen Portal</span>
            </div>
            <span className="text-[10px] bg-amber-400/20 text-amber-300 px-1.5 py-0.5 rounded">Phase 1</span>
          </button>

          {/* Main Navigation */}
          <div>
            <div className="px-2 mb-2 text-[10px] font-bold tracking-wider text-blue-300/70 uppercase">
              Administrative Modules
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectTab(item.id);
                      if (onClose) onClose();
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition group ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md font-semibold ring-1 ring-blue-400/30'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`p-1.5 rounded-lg transition ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-white/5 text-slate-300 group-hover:bg-white/15 group-hover:text-white'
                      }`}>
                        <Icon className="w-4 h-4 shrink-0" />
                      </div>
                      <div className="truncate">
                        <div className="text-xs truncate">{item.label}</div>
                        <div className={`text-[10px] truncate ${isActive ? 'text-blue-100' : 'text-slate-400'}`}>
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    {item.badge && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ml-1.5 ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Live SLA Compliance Card */}
          <div className="p-3 bg-blue-950/60 border border-blue-400/20 rounded-xl text-xs space-y-2">
            <div className="flex items-center justify-between text-blue-200">
              <span className="font-bold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" /> SLA Compliance
              </span>
              <span className="font-bold text-emerald-400">
                {stats.slaComplianceRate !== undefined ? `${stats.slaComplianceRate}%` : '85%'}
              </span>
            </div>
            <div className="w-full bg-blue-900/50 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-400 to-blue-400 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${stats.slaComplianceRate || 85}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-300">
              Mandatory Right to Citizen Services Act monitoring active.
            </p>
          </div>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-blue-900/40 text-[10px] text-blue-300/60 flex items-center justify-between bg-black/20">
          <span>Smart Grievance Admin v3.0</span>
          <span className="font-semibold text-blue-200">Govt of NCT</span>
        </div>
      </aside>
    </>
  );
}
