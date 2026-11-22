import React from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Users2, 
  AlertOctagon, 
  Bot, 
  MapPin, 
  ShieldCheck, 
  CheckCircle,
  FileText,
  ArrowRightLeft
} from 'lucide-react';

export default function Sidebar({ activeTab, onSelectTab, currentLang, isOpen, onClose, onSwitchPortal }) {
  const navItems = [
    {
      id: 'overview',
      label: currentLang === 'hi' ? 'डैशबोर्ड एवं शिकायतें' : 'My Complaints & Overview',
      subtitle: currentLang === 'hi' ? 'ट्रैकिंग एवं इतिहास' : 'Records & Tracking',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'register',
      label: currentLang === 'hi' ? 'नई शिकायत दर्ज करें' : 'Register New Complaint',
      subtitle: currentLang === 'hi' ? 'एआई समर्थित फॉर्म' : 'AI-Assisted Multi-step',
      icon: PlusCircle,
      badge: 'AI Powered',
      badgeColor: 'bg-blue-100 text-blue-700'
    },
    {
      id: 'community',
      label: currentLang === 'hi' ? 'कम्युनिटी मुद्दे' : 'Join Community Issue',
      subtitle: currentLang === 'hi' ? 'सामूहिक वार्ड समस्याएं' : 'Ward Clusters & Map',
      icon: Users2,
      badge: '3 Nearby',
      badgeColor: 'bg-emerald-100 text-emerald-800'
    },
    {
      id: 'emergency',
      label: currentLang === 'hi' ? 'आपातकालीन रिपोर्ट' : 'Report Emergency Issue',
      subtitle: currentLang === 'hi' ? 'तत्काल नागरिक खतरे' : 'High Hazard Dispatch',
      icon: AlertOctagon,
      badge: 'Priority',
      badgeColor: 'bg-red-100 text-red-700 font-bold animate-pulse'
    },
    {
      id: 'ai-assistant',
      label: currentLang === 'hi' ? 'एआई सहायक से पूछें' : 'Ask AI Assistant',
      subtitle: currentLang === 'hi' ? 'द्विभाषी मार्गदर्शन' : 'Bilingual Civic Agent',
      icon: Bot,
      badge: 'Online',
      badgeColor: 'bg-purple-100 text-purple-700'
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
        <div className="p-4 space-y-6 overflow-y-auto">
          
          {/* Ward & Citizen Badge Card */}
          <div className="p-3.5 bg-gradient-to-br from-slate-900 to-[#0B2545] rounded-xl text-white shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-blue-200">
                Jurisdiction
              </span>
              <span className="flex items-center gap-1 text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded-full border border-emerald-400/30">
                <CheckCircle className="w-2.5 h-2.5" /> Active Portal
              </span>
            </div>
            <div className="font-bold text-sm text-white flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Ward 42, South Delhi</span>
            </div>
            <p className="text-[11px] text-slate-300 mt-1 pl-5.5">
              Greater Kailash / Kalkaji Circle
            </p>
            <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
              <span>Citizen ID: <strong className="text-white font-mono">CIT-88219</strong></span>
              <span className="text-emerald-400 font-semibold">Tier 1 Redressal</span>
            </div>
          </div>

          {/* Main Navigation */}
          <div>
            <div className="px-2 mb-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              {currentLang === 'hi' ? 'नागरिक सेवाएं' : 'Citizen Modules'}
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
                    className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition group ${
                      isActive
                        ? 'bg-[#0B2545] text-white shadow-sm font-semibold'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`p-2 rounded-lg transition ${
                        isActive
                          ? 'bg-white/15 text-white'
                          : 'bg-slate-100 text-slate-600 group-hover:bg-white group-hover:text-blue-700 group-hover:shadow-xs'
                      }`}>
                        <Icon className="w-4 h-4 shrink-0" />
                      </div>
                      <div className="truncate">
                        <div className="text-xs truncate">{item.label}</div>
                        <div className={`text-[10px] truncate ${isActive ? 'text-blue-200' : 'text-slate-400'}`}>
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    {item.badge && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ml-1.5 ${
                        isActive ? 'bg-white/20 text-white' : item.badgeColor
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Citizen Rights & SLA Charter */}
          <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-blue-900 text-xs">
              <ShieldCheck className="w-4 h-4 text-blue-700" />
              <span>Citizen Redressal Charter</span>
            </div>
            <p className="text-[11px] text-blue-800/80 leading-relaxed">
              Every complaint is bound by the Delhi Right to Citizen Services Act with automated Level-1 Escalation upon SLA breach.
            </p>
          </div>

        </div>

        {/* Officer Desk Switcher & Footer info */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-2">
          {onSwitchPortal && (
            <button
              onClick={onSwitchPortal}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-white bg-[#0B2545] hover:bg-[#133E6E] rounded-xl transition shadow-xs"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-blue-300" />
              <span>Switch to Officer Portal</span>
            </button>
          )}
          <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
            <span>Smart Grievance v2.0</span>
            <span className="font-semibold text-slate-500">Government of NCT</span>
          </div>
        </div>
      </aside>
    </>
  );
}
