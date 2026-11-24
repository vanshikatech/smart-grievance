import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Bell, 
  PhoneCall, 
  Languages, 
  Sparkles, 
  Search,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronDown,
  Home,
  LogOut
} from 'lucide-react';

export default function Header({ 
  currentLang, 
  onToggleLang, 
  onSelectNav,
  searchTerm,
  onSearchChange,
  onSwitchPortal,
  onSwitchToAdminPortal,
  onNavigateHome,
  onLogout
}) {
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    {
      id: 1,
      title: "Officer Assigned: GRV-2026-1042",
      desc: "Er. Sunil Sharma (Senior Executive Engg) dispatched for sewage dewatering.",
      time: "25 mins ago",
      read: false
    },
    {
      id: 2,
      title: "Level-1 SLA Escalation Triggered",
      desc: "Complaint GRV-2026-1038 exceeded 5-day SLA deadline. Alert sent to Chief Engineer.",
      time: "2 hours ago",
      read: false
    },
    {
      id: 3,
      title: "Community Issue Progress",
      desc: "Water booster pump procurement approved for Pocket C community issue.",
      time: "Yesterday",
      read: true
    }
  ];

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Civic Branding */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B2545] to-[#134074] flex items-center justify-center text-white shadow-sm ring-1 ring-blue-900/10">
              <ShieldCheck className="w-6 h-6 text-blue-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-[#0B2545]">
                  SMART GRIEVANCE
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wide">
                  <Sparkles className="w-2.5 h-2.5 text-blue-600" /> Phase 1 Citizen
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden md:block">
                AI-Powered Complaint Escalation & Civic Redressal Portal
              </p>
            </div>
          </div>

          {/* Quick Search */}
          <div className="hidden lg:flex items-center flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm || ''}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={currentLang === 'hi' ? "शिकायत आईडी, विषय या वार्ड खोजें..." : "Search complaint ID, category, or keyword..."}
                className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Actions & Utilities */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            
            {/* Officer Portal Switcher Button */}
            {onSwitchPortal && (
              <button
                onClick={onSwitchPortal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#0B2545] text-white hover:bg-[#133E6E] border border-blue-900 transition shadow-2xs"
                title="Switch to Municipal Officer Investigation Desk"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-blue-300" />
                <span className="hidden sm:inline">Officer Portal</span>
                <span className="sm:hidden">Officer</span>
              </button>
            )}

            {/* Admin / Nodal Officer Portal Switcher */}
            {onSwitchToAdminPortal && (
              <button
                onClick={onSwitchToAdminPortal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#0B2545] text-white hover:bg-[#134074] transition shadow-xs border border-blue-900 group"
                title="Switch to Admin & Nodal Officer Portal"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition duration-200" />
                <span className="hidden sm:inline">Admin / Nodal Portal</span>
                <span className="sm:hidden">Admin</span>
              </button>
            )}

            {/* Direct 112 Hotline Button */}
            <button
              onClick={() => onSelectNav('emergency')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 hover:border-red-300 transition shadow-2xs group"
              title="Official Emergency Hotline Guidance"
            >
              <PhoneCall className="w-3.5 h-3.5 text-red-600 group-hover:animate-pulse" />
              <span className="hidden sm:inline font-bold">Emergency 112</span>
              <span className="sm:hidden font-bold">112</span>
            </button>

            {/* Language Switcher */}
            <button
              onClick={onToggleLang}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition"
              title="Toggle English / हिन्दी"
            >
              <Languages className="w-3.5 h-3.5 text-slate-600" />
              <span className="font-semibold">{currentLang === 'hi' ? 'हिन्दी' : 'English'}</span>
            </button>

            {/* Notifications Menu */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                aria-label="View notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-600 ring-2 ring-white"></span>
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in">
                  <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                      Citizen Alerts & Updates
                    </span>
                    <span className="text-[11px] font-semibold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                      2 Unread
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} className={`p-3 text-xs hover:bg-slate-50 transition cursor-pointer ${!n.read ? 'bg-blue-50/40' : ''}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-900">{n.title}</span>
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
                      Close Notification Tray
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Citizen Profile Quick View */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center font-bold text-blue-900 text-xs shadow-2xs">
                RK
              </div>
              <div className="hidden xl:block text-left">
                <div className="text-xs font-bold text-slate-800 leading-tight">
                  Rajesh Kumar
                </div>
                <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Verified Citizen
                </div>
              </div>

              {/* Home & Logout CTAs */}
              {onNavigateHome && (
                <button
                  onClick={onNavigateHome}
                  className="p-1.5 text-slate-400 hover:text-[#0B2545] hover:bg-slate-100 rounded-lg transition"
                  title="Return to Public Landing Page"
                >
                  <Home className="w-4 h-4" />
                </button>
              )}
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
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
