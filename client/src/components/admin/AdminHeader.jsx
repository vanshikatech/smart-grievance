import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Bell,
  Search,
  Languages,
  Menu,
  PhoneCall,
  Clock,
  ArrowLeftRight,
  Sparkles,
  Zap,
  Home,
  LogOut
} from 'lucide-react';

export default function AdminHeader({
  onToggleSidebar,
  onSwitchPortal,
  currentLang = 'en',
  onToggleLang,
  stats = {},
  searchTerm = '',
  onSearchChange,
  onNavigateHome,
  onLogout
}) {
  const [showNotifications, setShowNotifications] = useState(false);

  const adminNotifications = [
    {
      id: 1,
      title: "Statutory SLA Breach Detected",
      desc: "Grievance GRV-2026-1033 exceeded 72-hour culvert desilting window. Flagged for Level 1 Escalation.",
      time: "15 mins ago",
      critical: true
    },
    {
      id: 2,
      title: "Level 1 Escalation Dispatched",
      desc: "Complaint GRV-2026-1038 forwarded to Chief Engineer with 24-hour fast-track patch order.",
      time: "1 hour ago",
      critical: false
    },
    {
      id: 3,
      title: "New High-Priority Intake",
      desc: "Water contamination alert logged in Ward 42. Auto-routed to Delhi Jal Board.",
      time: "2 hours ago",
      critical: false
    }
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#0B2545] text-white border-b border-blue-900/60 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Mobile hamburger & branding */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              aria-label="Toggle navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-sm ring-1 ring-white/20">
              <ShieldCheck className="w-5 h-5 text-blue-100" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base tracking-tight text-white">
                  SMART GRIEVANCE
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 uppercase tracking-wide">
                  <Zap className="w-2.5 h-2.5 text-amber-400" /> Phase 3 Admin & Nodal
                </span>
              </div>
              <p className="text-[10px] text-blue-200 hidden md:block">
                Govt of NCT • Zonal Grievance Escalation & SLA Monitoring
              </p>
            </div>
          </div>

          {/* Quick Global Search */}
          <div className="hidden md:flex items-center flex-1 max-w-sm mx-4">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-blue-300 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search Grievance ID, officer, citizen, ward..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-blue-950/60 border border-blue-800 rounded-lg text-white placeholder:text-blue-300/60 focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
            </div>
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Portal Switcher Button */}
            <button
              onClick={onSwitchPortal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-blue-100 border border-white/20 transition shadow-2xs group"
              title="Return to Citizen Portal view"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-180 transition-transform duration-300" />
              <span className="hidden sm:inline">Citizen Portal</span>
              <span className="sm:hidden">Citizen</span>
            </button>

            {/* Notifications Tray */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition"
                aria-label="View notifications"
              >
                <Bell className="w-4 h-4" />
                {stats.overdueComplaints > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-[#0B2545] animate-ping" />
                )}
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-[#0B2545]" />
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 text-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in duration-200">
                  <div className="p-3 bg-[#0B2545] text-white flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Administrative Alerts
                    </span>
                    <span className="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded-full">
                      {stats.overdueComplaints || 2} Breaches
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {adminNotifications.map((n) => (
                      <div key={n.id} className="p-3 text-xs hover:bg-slate-50 transition">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`font-bold ${n.critical ? 'text-red-700' : 'text-slate-900'}`}>
                            {n.title}
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {n.time}
                          </span>
                        </div>
                        <p className="text-slate-600 text-[11px] leading-relaxed">{n.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div className="p-2 bg-slate-50 border-t border-slate-200 text-center">
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-[11px] font-semibold text-blue-700 hover:text-blue-800"
                    >
                      Close Alert Tray
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Officer Profile Badge */}
            <div className="flex items-center gap-2 pl-2 border-l border-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center font-black text-xs shadow-xs">
                RM
              </div>
              <div className="hidden xl:block text-left text-xs">
                <div className="font-bold text-white leading-tight">
                  Er. R. Meena
                </div>
                <div className="text-[10px] text-amber-300 font-semibold">
                  Chief Nodal Officer
                </div>
              </div>

              {/* Home & Logout CTAs */}
              {onNavigateHome && (
                <button
                  onClick={onNavigateHome}
                  className="p-1.5 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition"
                  title="Return to Public Landing Page"
                >
                  <Home className="w-4 h-4" />
                </button>
              )}
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="p-1.5 text-blue-200 hover:text-rose-400 hover:bg-rose-500/20 rounded-lg transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
}
