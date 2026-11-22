import React from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  FileCheck, 
  Clock, 
  AlertTriangle, 
  ShieldCheck, 
  Building2, 
  ArrowRightLeft, 
  CheckCircle2, 
  BadgePercent,
  Timer
} from 'lucide-react';

export default function OfficerSidebar({
  activeTab,
  onSelectTab,
  currentOfficer,
  stats,
  isOpen,
  onClose,
  onSwitchPortal
}) {
  const navItems = [
    {
      id: 'overview',
      label: 'Officer Overview',
      subtitle: 'KPIs, SLA rates & Category stats',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'assigned',
      label: 'Assigned Complaints',
      subtitle: 'Full queue, filters & actions',
      icon: ClipboardList,
      badge: stats?.totalAssigned ? `${stats.totalAssigned}` : '0',
      badgeColor: 'bg-blue-100 text-blue-800 font-bold'
    },
    {
      id: 'atr',
      label: 'Action Taken Reports (ATR)',
      subtitle: 'Official resolution sign-offs',
      icon: FileCheck,
      badge: stats?.resolved ? `${stats.resolved} Filed` : '0',
      badgeColor: 'bg-emerald-100 text-emerald-800'
    },
    {
      id: 'sla',
      label: 'SLA & Escalation Desk',
      subtitle: 'Deadline alerts & breach risks',
      icon: Clock,
      badge: (stats?.nearingSla || stats?.escalated) ? `${(stats?.nearingSla || 0) + (stats?.escalated || 0)} Urgent` : null,
      badgeColor: 'bg-amber-100 text-amber-800 font-bold'
    }
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          onClick={onClose} 
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden backdrop-blur-xs"
        />
      )}

      <aside className={`fixed lg:static top-16 bottom-0 left-0 z-40 w-72 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-4 space-y-5 overflow-y-auto">
          
          {/* Officer Identity Card */}
          <div className="p-3.5 bg-gradient-to-br from-[#0B2545] to-[#133E6E] rounded-xl text-white shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-blue-200">
                Authorized Officer
              </span>
              <span className="flex items-center gap-1 text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded-full border border-emerald-400/30">
                <CheckCircle2 className="w-2.5 h-2.5" /> Duty Active
              </span>
            </div>

            <div className="flex items-start gap-2.5 mt-2">
              <div className="w-9 h-9 rounded-lg bg-blue-600/50 border border-blue-400/30 flex items-center justify-center font-extrabold text-sm text-white shrink-0">
                {currentOfficer?.name?.slice(0, 2).toUpperCase() || 'OF'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white truncate">
                  {currentOfficer?.name || 'Authorized Officer'}
                </p>
                <p className="text-[11px] text-blue-200 truncate">
                  {currentOfficer?.designation || 'Field Investigation Officer'}
                </p>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px]">
              <span className="text-blue-200/80">Department:</span>
              <span className="font-semibold text-white truncate max-w-[150px]">
                {currentOfficer?.department || 'Civic Authority'}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px]">
              <span className="text-blue-200/80">Jurisdiction:</span>
              <span className="font-semibold text-amber-300">
                {currentOfficer?.ward || 'Ward 42, South Delhi'}
              </span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1">
            <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Officer Modules
            </p>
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
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm font-medium transition group ${
                    isActive
                      ? 'bg-blue-50 text-blue-900 font-bold border-l-4 border-blue-700 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 transition ${
                      isActive ? 'text-blue-700' : 'text-slate-400 group-hover:text-slate-700'
                    }`} />
                    <div className="min-w-0">
                      <div className="truncate leading-tight">{item.label}</div>
                      <div className="text-[10px] text-slate-400 font-normal truncate mt-0.5">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ml-2 shrink-0 ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Department SLA Charter Quick Reference */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2">
              <Timer className="w-3.5 h-3.5 text-blue-700" />
              <span>SLA Resolution Charter</span>
            </div>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between py-0.5">
                <span className="text-slate-600 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-600"></span> Emergency / Critical:
                </span>
                <span className="font-bold text-red-700">4 Hours</span>
              </div>
              <div className="flex items-center justify-between py-0.5">
                <span className="text-slate-600 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span> High Priority:
                </span>
                <span className="font-bold text-amber-700">24 Hours</span>
              </div>
              <div className="flex items-center justify-between py-0.5">
                <span className="text-slate-600 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span> Medium Priority:
                </span>
                <span className="font-bold text-blue-700">48 Hours</span>
              </div>
              <div className="flex items-center justify-between py-0.5">
                <span className="text-slate-600 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-400"></span> Low / Routine:
                </span>
                <span className="font-bold text-slate-700">72 Hours</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Switcher: Citizen Portal */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/60">
          <button
            onClick={onSwitchPortal}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-blue-900 bg-blue-100/70 hover:bg-blue-100 border border-blue-200 rounded-xl transition shadow-xs"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-blue-700" />
            <span>Switch to Citizen Portal</span>
          </button>
          <p className="text-[10px] text-center text-slate-400 mt-2">
            Smart Grievance v2.0 • Civic Redressal
          </p>
        </div>
      </aside>
    </>
  );
}
