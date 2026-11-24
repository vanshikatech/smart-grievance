import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Bell, 
  Clock, 
  Search, 
  AlertTriangle,
  ChevronDown,
  UserCheck,
  Building2,
  ExternalLink,
  ArrowRightLeft,
  Home,
  LogOut
} from 'lucide-react';

export default function OfficerHeader({
  currentOfficer,
  officersList = [],
  onSelectOfficer,
  onSwitchPortal,
  nearingSlaCount = 0,
  notifications = [],
  searchTerm,
  onSearchChange,
  onSelectNav,
  onNavigateHome,
  onLogout
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showOfficerMenu, setShowOfficerMenu] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#0B2545] text-white border-b border-blue-900/60 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Civic Officer Branding */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-sm ring-1 ring-white/20">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-white">
                  SMART GRIEVANCE
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 uppercase tracking-wider">
                  Officer Portal
                </span>
              </div>
              <p className="text-[11px] text-blue-200 font-medium hidden md:block">
                Departmental Redressal, Field Investigation & SLA Enforcement Desk
              </p>
            </div>
          </div>

          {/* Quick Search */}
          <div className="hidden lg:flex items-center flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-blue-300 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm || ''}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search complaint ID, citizen, landmark, or category..."
                className="w-full pl-9 pr-4 py-1.5 text-xs bg-white/10 text-white placeholder-blue-200/60 border border-white/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/15 transition"
              />
            </div>
          </div>

          {/* Right Action Utilities */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            
            {/* SLA Alert Pill */}
            {nearingSlaCount > 0 && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-200 border border-amber-400/30 animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                <span>{nearingSlaCount} Nearing SLA</span>
              </div>
            )}

            {/* Notifications Menu */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition"
                aria-label="Officer alerts"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-[#0B2545]"></span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white text-slate-800 border border-slate-200 rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
                  <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Officer Action Alerts
                    </span>
                    <span className="text-[11px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                      {notifications.length} Active
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-500">
                        No critical SLA alerts at this moment.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div 
                          key={n.id} 
                          onClick={() => {
                            setShowNotifications(false);
                            if (onSelectNav) onSelectNav('sla-escalation');
                          }}
                          className="p-3 text-xs hover:bg-slate-50 transition cursor-pointer"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-slate-900 truncate mr-2">{n.title}</span>
                            <span className="text-[10px] text-red-600 font-bold shrink-0">{n.time}</span>
                          </div>
                          <p className="text-slate-600 text-[11px] leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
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

            {/* Officer Profile & Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowOfficerMenu(!showOfficerMenu)}
                className="flex items-center gap-2 p-1.5 pl-2 bg-white/10 hover:bg-white/15 border border-white/15 rounded-xl transition text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-600 border border-white/30 flex items-center justify-center font-bold text-white text-xs shadow-xs">
                  {currentOfficer?.avatar || 'OF'}
                </div>
                <div className="hidden xl:block">
                  <div className="text-xs font-bold text-white leading-tight">
                    {currentOfficer?.name || 'Department Officer'}
                  </div>
                  <div className="text-[10px] text-blue-200 font-medium">
                    {currentOfficer?.departmentName?.split('(')[0] || 'Civic Authority'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-blue-300 ml-1" />
              </button>

              {/* Officer Selection Dropdown */}
              {showOfficerMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-white text-slate-800 border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in p-2">
                  <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Switch Officer Profile (Role Testing)
                  </div>
                  <div className="space-y-1">
                    {officersList.map((off) => (
                      <button
                        key={off.id}
                        onClick={() => {
                          onSelectOfficer(off);
                          setShowOfficerMenu(false);
                        }}
                        className={`w-full text-left p-2 rounded-lg text-xs transition flex items-center gap-2.5 ${
                          currentOfficer?.id === off.id
                            ? 'bg-blue-50 text-blue-900 font-bold border border-blue-200'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="w-7 h-7 rounded-md bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-[11px] shrink-0">
                          {off.avatar}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-bold text-xs">{off.name}</div>
                          <div className="text-[10px] text-slate-500 truncate">{off.departmentName}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Portal Switcher Button: Switch to Citizen Portal */}
            <button
              onClick={onSwitchPortal}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-sm transition"
              title="Switch to Citizen Portal view"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Citizen Portal</span>
            </button>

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
    </header>
  );
}
