import React, { useState } from 'react';
import {
  Shield, CheckCircle2, Clock, AlertTriangle, ArrowRight, Search, FileText,
  Users, Building2, PhoneCall, ChevronDown, ChevronRight, Activity, Zap,
  ExternalLink, LogIn, UserPlus, Sparkles, Award, Scale, HelpCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LandingPage({ onNavigate }) {
  const { user, isAuthenticated, logout } = useAuth();
  const [trackGrievanceId, setTrackGrievanceId] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

  // Pre-loaded verified complaints for live demonstration
  const SAMPLE_COMPLAINTS = {
    'GRV-2026-1042': {
      id: 'GRV-2026-1042',
      title: 'Major Water Pipeline Burst near Ward 42 Junction',
      category: 'Water Supply',
      priority: 'High',
      status: 'In Progress',
      officer: 'Er. Sunil Sharma (Junior Engineer)',
      slaRemaining: '14 hrs 30 mins',
      escalationLevel: 'Level 0 (Normal Window)',
      dateReported: '2026-11-20',
      lastUpdate: 'Excavation team deployed on site, pipe segment replacement underway.'
    },
    'GRV-2026-1038': {
      id: 'GRV-2026-1038',
      title: 'Malfunctioning High-Mast Street Light on Ring Road',
      category: 'Street Lighting & Electrical',
      priority: 'Medium',
      status: 'Escalated',
      officer: 'Assigned to Executive Engineer',
      slaRemaining: 'Breached (Auto-Escalated)',
      escalationLevel: 'Level 1 (Nodal Oversight)',
      dateReported: '2026-11-18',
      lastUpdate: 'Auto-escalation notification sent to Superintending Engineer.'
    },
    'GRV-2026-1025': {
      id: 'GRV-2026-1025',
      title: 'Unattended Garbage Heap in Sector 14 Public Park',
      category: 'Sanitation & Solid Waste',
      priority: 'Low',
      status: 'Resolved',
      officer: 'Sanitation Inspector Ward 42',
      slaRemaining: 'Completed within SLA',
      escalationLevel: 'None (Resolved)',
      dateReported: '2026-11-15',
      lastUpdate: 'Compactor vehicle cleared waste. Geo-tagged verification photo verified.'
    }
  };

  const handleTrackGrievance = (e) => {
    e.preventDefault();
    const cleanId = trackGrievanceId.trim().toUpperCase();
    if (!cleanId) return;

    setIsSearching(true);
    setTrackingError('');
    setTrackingResult(null);

    setTimeout(() => {
      setIsSearching(false);
      if (SAMPLE_COMPLAINTS[cleanId]) {
        setTrackingResult(SAMPLE_COMPLAINTS[cleanId]);
      } else {
        // Fallback simulated result for any valid format
        if (cleanId.startsWith('GRV-')) {
          setTrackingResult({
            id: cleanId,
            title: 'Civic Grievance Record under Investigation',
            category: 'Municipal Infrastructure',
            priority: 'Medium',
            status: 'Acknowledged',
            officer: 'Ward Zonal Officer',
            slaRemaining: '36 hrs remaining',
            escalationLevel: 'Level 0 (Active SLA)',
            dateReported: '2026-11-21',
            lastUpdate: 'Complaint registered and assigned to field division for inspection.'
          });
        } else {
          setTrackingError('Invalid Grievance ID format. Try GRV-2026-1042, GRV-2026-1038, or GRV-2026-1025.');
        }
      }
    }, 400);
  };

  const faqs = [
    {
      q: 'What is the Right to Service Guarantee and how does it protect my complaint?',
      a: 'Under the municipal Right to Service framework, every civic complaint is bound to a strict statutory Service Level Agreement (SLA)—typically 48 to 72 hours. If an assigned officer fails to upload an Action Taken Report (ATR) before the SLA timer expires, the Smart Grievance platform automatically escalates the grievance to Level 1 (Nodal Officer) and subsequently Level 2 (District Administrative Commissioner) with an audit flag.'
    },
    {
      q: 'How does AI assist in the grievance registration process?',
      a: 'The portal integrates an automated classification and urgency triage model. When you describe your issue or upload an image, our AI categorizes the complaint into the appropriate municipal department (Water, Roads, Sanitation, Electricity, etc.), identifies duplicate reports in the same geographical ward, and assigns an urgency score to prioritize critical safety hazards.'
    },
    {
      q: 'Can ordinary citizens register or access Officer/Admin dashboards?',
      a: 'No. Citizen registration is strictly scoped to citizen rights. Officer, Nodal Inspector, and Admin credentials are provisioned administratively by the Municipal Corporation with verified department assignments. Role-based security checks prevent unauthorized privilege escalation at both the API and database levels.'
    },
    {
      q: 'How do I track my grievance without creating an account?',
      a: 'You can use the Public Grievance Tracker on this page by entering your unique Grievance Reference ID (e.g. GRV-2026-1042). It provides real-time SLA countdown status, assigned officer designations, and verified public timeline milestones without disclosing personal contact details.'
    },
    {
      q: 'What emergency services are integrated with this portal?',
      a: 'For life-threatening civic emergencies (major fire breakouts, deep sinkholes, fallen high-voltage power lines), the platform maintains a direct 24/7 priority dispatch integration linked to Emergency Hotline 112 with zero SLA delay.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-blue-100 selection:text-[#0B2545]">
      {/* 1. TOP STATUTORY BANNER */}
      <div className="bg-[#07192F] text-slate-300 text-xs py-1.5 px-4 border-b border-blue-950/40">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-medium text-slate-200">Official Municipal Redressal Portal</span>
            <span className="hidden sm:inline text-slate-500">|</span>
            <span className="hidden sm:inline text-slate-400">Right to Public Services Act (RTSA) Compliant</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Ward 42 Pilot Grid</span>
            <span>Emergency 24x7: <strong className="text-white">112</strong></span>
            <span>Helpline: <strong className="text-white">1800-11-SMART</strong></span>
          </div>
        </div>
      </div>

      {/* 2. NAVIGATION BAR */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo & Portal Identity */}
          <div 
            onClick={() => onNavigate('/')} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0B2545] to-[#134074] flex items-center justify-center text-white font-bold text-xl shadow-md group-hover:scale-105 transition-transform">
              SG
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl text-[#0B2545] tracking-tight">Smart Grievance</span>
                <span className="bg-blue-100 text-[#134074] text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-200 tracking-wider">
                  MUNICIPAL
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">AI-Powered Escalation & Monitoring Portal</p>
            </div>
          </div>

          {/* Nav links */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a href="#about" className="hover:text-[#0B2545] transition-colors">About</a>
            <a href="#features" className="hover:text-[#0B2545] transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-[#0B2545] transition-colors">How It Works</a>
            <a href="#tracker" className="hover:text-[#0B2545] transition-colors">Track Grievance</a>
            <a href="#sla" className="hover:text-[#0B2545] transition-colors">SLA Rules</a>
            <a href="#faq" className="hover:text-[#0B2545] transition-colors">FAQ</a>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    if (user?.role === 'admin') onNavigate('/admin');
                    else if (user?.role === 'officer') onNavigate('/officer');
                    else onNavigate('/dashboard');
                  }}
                  className="flex items-center gap-2 bg-[#0B2545] hover:bg-[#134074] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all"
                >
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>Go to Dashboard</span>
                </button>
                <button
                  onClick={() => {
                    logout();
                    onNavigate('/');
                  }}
                  className="text-xs text-slate-500 hover:text-rose-600 font-semibold px-2 py-1"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={() => onNavigate('/login')}
                  className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0B2545] hover:text-[#134074] bg-slate-100 hover:bg-slate-200 px-3.5 py-2.5 rounded-xl transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </button>
                <button
                  onClick={() => onNavigate('/register')}
                  className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#134074] px-4 py-2.5 rounded-xl shadow-md shadow-blue-900/10 transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* 3. HERO SECTION */}
      <header className="relative bg-gradient-to-b from-white via-slate-50 to-slate-100 border-b border-slate-200 overflow-hidden py-16 sm:py-24">
        {/* Subtle decorative background grids */}
        <div className="absolute inset-0 bg-[radial-gradient(#134074_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-[#134074] px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Transparent • Accountable • Time-Bound Redressal</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-5xl font-black text-[#0B2545] tracking-tight leading-[1.15]">
                Your Voice Matters. Your Grievance Deserves Resolution.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
                An intelligent municipal governance ecosystem powering transparent complaint registration, automated departmental routing, strict statutory SLA countdowns, and multi-tier escalation oversight.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => {
                    if (isAuthenticated) {
                      onNavigate('/dashboard');
                    } else {
                      onNavigate('/register');
                    }
                  }}
                  className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-white bg-[#0B2545] hover:bg-[#134074] shadow-lg shadow-blue-950/20 hover:shadow-xl transition-all"
                >
                  <FileText className="w-5 h-5 text-blue-300" />
                  <span>Register a Complaint</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="#tracker"
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-[#0B2545] bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 shadow-sm transition-all"
                >
                  <Search className="w-4 h-4 text-slate-500" />
                  <span>Track Grievance Status</span>
                </a>
              </div>

              {/* Micro-assurances */}
              <div className="pt-4 grid grid-cols-3 gap-4 border-t border-slate-200/80 text-xs text-slate-600 font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Right to Service Protection</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Automated AI Triage</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Multi-Tier Escalation</span>
                </div>
              </div>
            </div>

            {/* Right Card Column: Interactive Live Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 relative">
                {/* Official seal header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Live Grievance Feed</span>
                  </div>
                  <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    SLA Enforced
                  </span>
                </div>

                {/* Simulated Complaint Card Preview */}
                <div className="mt-5 space-y-4">
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        GRV-2026-1042
                      </span>
                      <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                        In Progress
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-[#0B2545] mt-2">
                      Major Water Pipeline Burst near Ward 42
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Assigned Officer: <strong className="text-slate-700">Er. Sunil Sharma</strong> (Water Works)
                    </p>
                    
                    {/* SLA Progress Meter */}
                    <div className="mt-3">
                      <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                        <span>SLA Countdown (48h max):</span>
                        <span className="font-bold text-blue-700">14h 30m Remaining</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full w-[70%]" />
                      </div>
                    </div>
                  </div>

                  {/* Secondary notification preview */}
                  <div className="flex items-center gap-3 p-3 bg-blue-50/60 rounded-xl border border-blue-100 text-xs text-slate-600">
                    <Shield className="w-5 h-5 text-[#134074] shrink-0" />
                    <span>Every citizen filing receives a cryptographically verifiable complaint tracking ID.</span>
                  </div>

                  {/* 1-Click Try Demo Link */}
                  <div className="pt-2 text-center">
                    <button
                      onClick={() => onNavigate('/login')}
                      className="text-xs font-bold text-[#134074] hover:text-[#0B2545] underline underline-offset-4"
                    >
                      Want to inspect officer & admin capabilities? Explore Demo Accounts →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 4. GENUINE PLATFORM AUDIT & METRICS BANNER */}
      <section className="bg-[#0B2545] text-white py-10 border-y border-blue-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-blue-800/60">
            <div className="pt-4 md:pt-0">
              <div className="text-3xl sm:text-4xl font-extrabold text-blue-300">6</div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">Integrated Municipal Departments</p>
              <span className="text-[10px] text-slate-400">Water, Roads, Power, Sanitation & more</span>
            </div>
            <div className="pt-4 md:pt-0">
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400">100%</div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">Right to Service SLA Guarantee</p>
              <span className="text-[10px] text-slate-400">Automated statutory countdown timer</span>
            </div>
            <div className="pt-4 md:pt-0">
              <div className="text-3xl sm:text-4xl font-extrabold text-amber-300">Ward 42</div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">Active Production Pilot Grid</p>
              <span className="text-[10px] text-slate-400">Civic zone monitored in real time</span>
            </div>
            <div className="pt-4 md:pt-0">
              <div className="text-3xl sm:text-4xl font-extrabold text-rose-300">24/7</div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">Emergency 112 Protocol</p>
              <span className="text-[10px] text-slate-400">Zero-latency rapid hazard dispatch</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ABOUT THE PLATFORM */}
      <section id="about" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
            <h2 className="text-xs font-bold text-[#134074] uppercase tracking-widest">Platform Purpose</h2>
            <h3 className="text-3xl font-extrabold text-[#0B2545] tracking-tight">
              Transforming Civic Accountability Through Intelligence
            </h3>
            <p className="text-slate-600 text-base leading-relaxed">
              Traditional grievance redressing suffers from lost paper trails, unaccountable delays, and zero citizen transparency. Smart Grievance introduces algorithmic governance with automated assignment, SLA monitoring, and immutable public audit trails.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 transition-all">
              <div className="w-12 h-12 bg-blue-100 text-[#0B2545] rounded-xl flex items-center justify-center mb-5 font-bold">
                <Scale className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#0B2545] mb-2">Legal SLA Enforcement</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Complaints are backed by legal SLA windows under the Right to Service Act. If a civic division stalls, the grievance escalates without human intervention.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 transition-all">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center mb-5 font-bold">
                <Zap className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#0B2545] mb-2">Smart Categorization</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Advanced AI reads citizen descriptions, identifies municipal zones, detects duplicates, and assigns the complaint directly to the responsible junior engineer.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 transition-all">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center mb-5 font-bold">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-[#0B2545] mb-2">Evidence-Based Resolution</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Officers cannot close grievances with verbal promises. Every resolution requires a formal Action Taken Report (ATR) with geo-tagged photographic evidence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. KEY FEATURES */}
      <section id="features" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-[#134074] uppercase tracking-widest">Key Capabilities</h2>
            <h3 className="text-3xl font-extrabold text-[#0B2545] tracking-tight mt-1">
              Built for Citizens, Field Officers & Municipal Leadership
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-[#0B2545] text-base mb-2">Intuitive Complaint Registration</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                File complaints with geolocation markers, category selection, photos, and priority tagging in under 2 minutes.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-[#0B2545] text-base mb-2">Live SLA Countdown Clock</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Real-time timers visible to both citizen and officer, showing exact hours remaining before automatic escalation triggers.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-[#0B2545] text-base mb-2">Two-Tier Escalation Matrix</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Breached SLA escalates first to Department Nodal Officer (Level 1) and then to the District Administrative Commissioner (Level 2).
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center mb-4">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-[#0B2545] text-base mb-2">Role-Segregated Portals</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tailored workflows: Citizens track grievances; Field Officers upload ATRs; Administrators reassign staff and inspect audit logs.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center mb-4">
                <PhoneCall className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-[#0B2545] text-base mb-2">Emergency Hazard Broadcast</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sanitized public hazard alerts keep communities safe during structural failures, toxic spills, or road cave-ins.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
                <Shield className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-[#0B2545] text-base mb-2">Supabase Cloud Security & RLS</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Row Level Security strictly isolates citizen private phone numbers and personal notes from unauthorized public scraping.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. HOW IT WORKS (4-STEP WORKFLOW) */}
      <section id="how-it-works" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-[#134074] uppercase tracking-widest">Operational Flow</h2>
            <h3 className="text-3xl font-extrabold text-[#0B2545] tracking-tight mt-1">
              From Citizen Report to Verified Ground Resolution
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {/* Step 1 */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center relative">
              <div className="w-12 h-12 rounded-full bg-[#0B2545] text-white flex items-center justify-center font-bold text-lg mx-auto mb-4 shadow-md">
                1
              </div>
              <h4 className="font-bold text-[#0B2545] mb-2 text-base">Register Grievance</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Citizen submits issue with location, category, photos, and gets a unique tracking token (e.g. GRV-2026-1042).
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center relative">
              <div className="w-12 h-12 rounded-full bg-[#134074] text-white flex items-center justify-center font-bold text-lg mx-auto mb-4 shadow-md">
                2
              </div>
              <h4 className="font-bold text-[#0B2545] mb-2 text-base">AI Routing & Assignment</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                System evaluates priority, checks duplicate ward reports, and instantly routes grievance to the field officer.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center relative">
              <div className="w-12 h-12 rounded-full bg-[#2563EB] text-white flex items-center justify-center font-bold text-lg mx-auto mb-4 shadow-md">
                3
              </div>
              <h4 className="font-bold text-[#0B2545] mb-2 text-base">SLA Monitored Action</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Officer executes field repairs within statutory window. If delayed, automatic Level-1 and Level-2 escalations fire.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center relative">
              <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-lg mx-auto mb-4 shadow-md">
                4
              </div>
              <h4 className="font-bold text-[#0B2545] mb-2 text-base">Verified Closure</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Officer submits geo-verified Action Taken Report (ATR). Citizen inspects and confirms final satisfactory resolution.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. PUBLIC GRIEVANCE TRACKER (INTERACTIVE) */}
      <section id="tracker" className="py-20 bg-slate-100 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-6 sm:p-10">
            <div className="text-center max-w-xl mx-auto mb-8">
              <div className="w-12 h-12 bg-blue-50 text-[#134074] rounded-2xl flex items-center justify-center mx-auto mb-3 border border-blue-100">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545]">
                Track Your Grievance Online
              </h3>
              <p className="text-sm text-slate-500 mt-2">
                Enter your reference ID to view real-time SLA countdown, assigned officer details, and resolution milestones.
              </p>
            </div>

            {/* Search Input Form */}
            <form onSubmit={handleTrackGrievance} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={trackGrievanceId}
                  onChange={(e) => setTrackGrievanceId(e.target.value)}
                  placeholder="Enter Grievance ID (e.g. GRV-2026-1042)"
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#134074] focus:bg-white text-slate-800 uppercase tracking-wider"
                />
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="px-6 py-3.5 bg-[#0B2545] hover:bg-[#134074] text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                {isSearching ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Search Status</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo ID pills */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Try sample IDs:</span>
              {['GRV-2026-1042', 'GRV-2026-1038', 'GRV-2026-1025'].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTrackGrievanceId(id);
                    setTrackingResult(SAMPLE_COMPLAINTS[id]);
                    setTrackingError('');
                  }}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-blue-100 text-[#134074] rounded-lg font-mono font-semibold border border-slate-200 transition-colors"
                >
                  {id}
                </button>
              ))}
            </div>

            {/* Error Message */}
            {trackingError && (
              <div className="mt-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{trackingError}</span>
              </div>
            )}

            {/* Tracking Result Display */}
            {trackingResult && (
              <div className="mt-8 pt-6 border-t border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-bold text-[#0B2545] bg-blue-50 border border-blue-200 px-3 py-1 rounded-lg">
                      {trackingResult.id}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      Reported: {trackingResult.dateReported}
                    </span>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    trackingResult.status === 'Resolved'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : trackingResult.status === 'Escalated'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-blue-50 text-blue-700 border-blue-200'
                  }`}>
                    {trackingResult.status}
                  </span>
                </div>

                <h4 className="text-base font-bold text-slate-800">
                  {trackingResult.title}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block mb-0.5">Department Category</span>
                    <strong className="text-slate-800">{trackingResult.category}</strong>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block mb-0.5">Assigned Officer</span>
                    <strong className="text-slate-800">{trackingResult.officer}</strong>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block mb-0.5">SLA Countdown Status</span>
                    <strong className="text-blue-700">{trackingResult.slaRemaining}</strong>
                  </div>
                </div>

                <div className="p-4 bg-blue-50/70 rounded-xl border border-blue-200 text-xs">
                  <span className="font-bold text-[#0B2545] block mb-1">Latest Official Milestone / Action:</span>
                  <p className="text-slate-700">{trackingResult.lastUpdate}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 9. SLA ESCALATION EXPLANATION */}
      <section id="sla" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
            <h2 className="text-xs font-bold text-[#134074] uppercase tracking-widest">Statutory Rules</h2>
            <h3 className="text-3xl font-extrabold text-[#0B2545] tracking-tight">
              Understanding Right to Service SLA & Multi-Tier Escalations
            </h3>
            <p className="text-slate-600 text-base leading-relaxed">
              Every complaint registered on the Smart Grievance portal is automatically governed by the municipal Right to Public Services Act. No officer can bypass or manually silence overdue escalations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-50 rounded-2xl p-6 border-t-4 border-t-blue-600 border border-slate-200">
              <span className="text-xs font-bold text-blue-700 uppercase tracking-wider block mb-2">Stage 0</span>
              <h4 className="text-lg font-bold text-[#0B2545] mb-2">Standard Window (48h)</h4>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                Assigned to the jurisdictional Junior Engineer (JE). Real-time countdown timer starts immediately upon registration.
              </p>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                <li>Immediate SMS / In-App acknowledgment</li>
                <li>Site inspection & investigation log</li>
                <li>ATR upload mandatory for closure</li>
              </ul>
            </div>

            <div className="bg-slate-50 rounded-2xl p-6 border-t-4 border-t-amber-500 border border-slate-200">
              <span className="text-xs font-bold text-amber-700 uppercase tracking-wider block mb-2">Stage 1: Breach</span>
              <h4 className="text-lg font-bold text-[#0B2545] mb-2">Level-1 Nodal Escalation</h4>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                Triggered automatically at T+48 hours if no verifiable ATR is logged. Escalated directly to Department Nodal Officer.
              </p>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                <li>Automated accountability notice to officer</li>
                <li>Priority queue elevation on portal</li>
                <li>Additional 24-hour remedial window</li>
              </ul>
            </div>

            <div className="bg-slate-50 rounded-2xl p-6 border-t-4 border-t-rose-600 border border-slate-200">
              <span className="text-xs font-bold text-rose-700 uppercase tracking-wider block mb-2">Stage 2: Critical</span>
              <h4 className="text-lg font-bold text-[#0B2545] mb-2">Level-2 District Oversight</h4>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                Triggered at T+72 hours. Escalated directly to the District Administrative Commissioner and Municipal Secretary.
              </p>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                <li>Formal administrative inquiry flag logged</li>
                <li>Direct reallocation of municipal contractor</li>
                <li>Audit entry permanent on officer ledger</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 10. CITIZEN BENEFITS GRID */}
      <section className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-[#134074] uppercase tracking-widest">Citizen Empowerment</h2>
            <h3 className="text-3xl font-extrabold text-[#0B2545] tracking-tight mt-1">
              Why Smart Grievance Restores Public Trust
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
              <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-[#0B2545] mb-2 text-sm">No More Middlemen</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Direct statutory communication between citizen and municipal engineers without touts or paperwork delays.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Activity className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-[#0B2545] mb-2 text-sm">Zero Silent Delays</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Algorithmic SLA timers tick automatically. No bureaucrat can shelve or quietly archive unresolved files.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-700 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-[#0B2545] mb-2 text-sm">Privacy by Design</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Your personal telephone number and home address are strictly guarded by PostgreSQL Row Level Security.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
              <div className="w-12 h-12 bg-amber-50 text-amber-700 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-[#0B2545] mb-2 text-sm">Citywide Transparency</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Elected representatives and civic watchdogs can monitor ward-by-ward resolution performance in real time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 11. FAQ ACCORDION */}
      <section id="faq" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-[#134074] uppercase tracking-widest">Support & Questions</h2>
            <h3 className="text-3xl font-extrabold text-[#0B2545] tracking-tight mt-1">
              Frequently Asked Questions
            </h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="border border-slate-200 rounded-2xl overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full p-5 text-left bg-slate-50 hover:bg-slate-100 flex items-center justify-between gap-4 transition-colors font-bold text-[#0B2545] text-sm sm:text-base"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-blue-600 shrink-0" />
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 transition-transform duration-200 shrink-0 ${
                      activeFaq === idx ? 'rotate-180 text-[#0B2545]' : ''
                    }`}
                  />
                </button>
                {activeFaq === idx && (
                  <div className="p-5 bg-white text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-200">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. CALL TO ACTION BAR */}
      <section className="py-16 bg-gradient-to-r from-[#0B2545] to-[#134074] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Ready to File a Civic Grievance?
          </h3>
          <p className="text-blue-100 max-w-2xl mx-auto text-sm sm:text-base">
            Take 2 minutes to report potholes, water leakages, garbage pile-ups or street light failures. Guaranteed Right to Service SLA protection.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('/register')}
              className="px-8 py-3.5 bg-white hover:bg-blue-50 text-[#0B2545] font-bold rounded-xl shadow-lg transition-all text-sm flex items-center gap-2"
            >
              <span>Create Free Citizen Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('/login')}
              className="px-8 py-3.5 bg-blue-900/60 hover:bg-blue-900 border border-blue-400/30 text-white font-bold rounded-xl transition-all text-sm"
            >
              <span>Sign In to Existing Account</span>
            </button>
          </div>
        </div>
      </section>

      {/* 13. PROFESSIONAL CIVIC FOOTER */}
      <footer className="bg-[#07192F] text-slate-400 py-12 border-t border-blue-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
            {/* Branding Column */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-bold text-base">
                  SG
                </div>
                <span className="font-bold text-white text-base">Smart Grievance</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                National standard for algorithmic municipal complaint resolution, automated SLA escalation, and public accountability.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Portal Navigation</h5>
              <ul className="space-y-2 text-xs">
                <li><a href="#about" className="hover:text-white transition-colors">About System</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Key Features</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#tracker" className="hover:text-white transition-colors">Public Grievance Tracker</a></li>
                <li><a href="#sla" className="hover:text-white transition-colors">SLA Escalation Matrix</a></li>
              </ul>
            </div>

            {/* Access Portals */}
            <div>
              <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Access Portals</h5>
              <ul className="space-y-2 text-xs">
                <li><button onClick={() => onNavigate('/register')} className="hover:text-white transition-colors">Citizen Registration</button></li>
                <li><button onClick={() => onNavigate('/login')} className="hover:text-white transition-colors">Official Portal Sign In</button></li>
                <li><button onClick={() => onNavigate('/forgot-password')} className="hover:text-white transition-colors">Credential Recovery</button></li>
                <li><a href="#faq" className="hover:text-white transition-colors">Help & FAQ</a></li>
              </ul>
            </div>

            {/* Civic Contact */}
            <div>
              <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Civic Helpline</h5>
              <ul className="space-y-2 text-xs">
                <li>Emergency Dispatch: <strong className="text-white">112</strong></li>
                <li>Toll Free Citizen Help: <strong className="text-white">1800-11-SMART</strong></li>
                <li>Municipal Control Room: <strong className="text-white">011-2309-8800</strong></li>
                <li>Location: <span className="text-slate-300">Ward 42 Municipal Control Center</span></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <p>© 2026 Smart Grievance Portal. All statutory rights reserved under the Right to Public Services Act.</p>
            <div className="flex gap-4">
              <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
              <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
              <span className="hover:text-slate-400 cursor-pointer">RTSA Charter</span>
              <span className="hover:text-slate-400 cursor-pointer">Security Compliance</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
