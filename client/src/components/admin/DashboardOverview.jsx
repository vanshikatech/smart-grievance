import React from 'react';
import {
  Users,
  ClipboardList,
  Clock,
  Activity,
  CheckCircle2,
  XCircle,
  AlertOctagon,
  AlertTriangle,
  TrendingUp,
  Building2,
  ShieldAlert,
  ArrowUpRight,
  RefreshCw,
  Flame,
  Check,
  ChevronRight,
  Zap
} from 'lucide-react';

export default function DashboardOverview({
  stats = {},
  onSelectTab,
  onRunScan,
  isScanning = false,
  onSelectFilter
}) {
  const kpis = [
    {
      id: 'citizens',
      label: 'Registered Citizens',
      value: stats.totalCitizens || 0,
      subtext: 'Verified civic filers',
      icon: Users,
      color: 'from-blue-600 to-indigo-700',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      tab: 'citizens'
    },
    {
      id: 'total',
      label: 'Total Complaints',
      value: stats.totalComplaints || 0,
      subtext: 'Cumulative registered',
      icon: ClipboardList,
      color: 'from-slate-700 to-slate-900',
      textColor: 'text-slate-800',
      bgColor: 'bg-slate-50',
      borderColor: 'border-slate-200',
      tab: 'complaints',
      filter: 'All'
    },
    {
      id: 'pending',
      label: 'Pending Triage',
      value: stats.pendingComplaints || 0,
      subtext: 'Awaiting assignment',
      icon: Clock,
      color: 'from-amber-500 to-amber-700',
      textColor: 'text-amber-700',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      tab: 'complaints',
      filter: 'Pending'
    },
    {
      id: 'inProgress',
      label: 'In-Progress Actions',
      value: stats.inProgressComplaints || 0,
      subtext: 'Field teams dispatched',
      icon: Activity,
      color: 'from-cyan-600 to-blue-700',
      textColor: 'text-cyan-700',
      bgColor: 'bg-cyan-50',
      borderColor: 'border-cyan-200',
      tab: 'complaints',
      filter: 'In Progress'
    },
    {
      id: 'resolved',
      label: 'Resolved Complaints',
      value: stats.resolvedComplaints || 0,
      subtext: 'Successfully closed',
      icon: CheckCircle2,
      color: 'from-emerald-600 to-emerald-800',
      textColor: 'text-emerald-700',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      tab: 'complaints',
      filter: 'Resolved'
    },
    {
      id: 'rejected',
      label: 'Rejected Complaints',
      value: stats.rejectedComplaints || 0,
      subtext: 'Non-jurisdiction / Invalid',
      icon: XCircle,
      color: 'from-rose-600 to-rose-800',
      textColor: 'text-rose-700',
      bgColor: 'bg-rose-50',
      borderColor: 'border-rose-200',
      tab: 'complaints',
      filter: 'Rejected'
    },
    {
      id: 'overdue',
      label: 'Overdue Complaints',
      value: stats.overdueComplaints || 0,
      subtext: 'Exceeded SLA timeline',
      icon: AlertOctagon,
      color: 'from-red-600 to-red-800',
      textColor: 'text-red-700',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      alert: true,
      tab: 'complaints',
      filter: 'Overdue'
    },
    {
      id: 'escalated',
      label: 'Escalated Complaints',
      value: stats.escalatedComplaints || 0,
      subtext: 'Notified higher authority',
      icon: AlertTriangle,
      color: 'from-purple-600 to-purple-800',
      textColor: 'text-purple-700',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      tab: 'escalations'
    }
  ];

  const departmentStats = stats.departmentStats || [];
  const priorityBreakdown = stats.priorityBreakdown || { Critical: 0, High: 0, Medium: 0, Low: 0 };
  const velocityTrend = stats.velocityTrend || [];

  // Compute max value for 7-day velocity chart
  const maxVelocity = Math.max(1, ...velocityTrend.map(v => Math.max(v.registered, v.resolved)));

  return (
    <div className="space-y-6">
      
      {/* Top Banner / SLA Overdue Watchdog Alert */}
      <div className="bg-gradient-to-r from-[#0B2545] via-[#134074] to-[#1D4ED8] rounded-2xl p-5 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-blue-400/20">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" /> Statutory SLA Engine Active
            </span>
            <span className="text-xs text-blue-200 font-mono">Ward 42 & South Circle</span>
          </div>
          <h2 className="text-lg font-black tracking-tight text-white">
            Admin & Nodal Officer Command Center
          </h2>
          <p className="text-xs text-blue-100/80 max-w-2xl leading-relaxed">
            Real-time monitoring of citizen grievances, automatic SLA breach detection, and multi-tier department escalation under the Delhi Right to Citizen Services Act.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onRunScan}
            disabled={isScanning}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition flex items-center gap-2 shadow-xs group"
            title="Scan database for SLA deadlines"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-300 ${isScanning ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
            <span>{isScanning ? 'Scanning...' : 'Scan Overdue SLA'}</span>
          </button>

          <button
            onClick={() => onSelectTab('reports')}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition shadow-md flex items-center gap-1.5"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Generate Reports</span>
          </button>
        </div>
      </div>

      {/* Critical SLA Overdue Banner if overdue > 0 */}
      {stats.overdueComplaints > 0 && (
        <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-xl shadow-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-100 text-red-700 shrink-0">
              <AlertOctagon className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="text-xs font-bold text-red-900">
                {stats.overdueComplaints} Grievance{stats.overdueComplaints > 1 ? 's' : ''} Exceeded Statutory SLA Timeline
              </div>
              <p className="text-[11px] text-red-700">
                Immediate review required. Authorized Nodal Officers should reassign or escalate to prevent administrative reprimand.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              if (onSelectFilter) onSelectFilter('Overdue');
              onSelectTab('complaints');
            }}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold shrink-0 transition shadow-xs flex items-center gap-1"
          >
            <span>Review Overdue</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 1. 8 Key Metric KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.id}
              onClick={() => {
                if (kpi.filter && onSelectFilter) onSelectFilter(kpi.filter);
                onSelectTab(kpi.tab);
              }}
              className={`p-4 rounded-2xl bg-white border ${kpi.borderColor} shadow-xs hover:shadow-md transition cursor-pointer group relative overflow-hidden`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    {kpi.label}
                  </span>
                  <div className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
                    {kpi.value}
                  </div>
                </div>
                <div className={`p-2.5 rounded-xl ${kpi.bgColor} ${kpi.textColor} group-hover:scale-110 transition duration-200`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-medium">{kpi.subtext}</span>
                <span className="text-blue-600 font-semibold group-hover:translate-x-0.5 transition flex items-center gap-0.5">
                  View <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Interactive Charts & Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: 7-Day Velocity Chart & Department Performance */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 7-Day Complaint Velocity Bar Chart */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  7-Day Grievance Flow (Registered vs Resolved)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Dynamic daily intake velocity and resolution clearance volume
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                  <span className="w-3 h-3 rounded bg-blue-600 inline-block" /> Registered
                </span>
                <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                  <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Resolved
                </span>
              </div>
            </div>

            {/* SVG Visual Bars */}
            <div className="pt-2">
              <div className="grid grid-cols-7 gap-3 items-end h-44 border-b border-slate-200 pb-2">
                {velocityTrend.map((item, idx) => {
                  const regHeight = Math.max(12, Math.round((item.registered / maxVelocity) * 120));
                  const resHeight = Math.max(12, Math.round((item.resolved / maxVelocity) * 120));

                  return (
                    <div key={idx} className="flex flex-col items-center gap-1 group">
                      <div className="flex items-end gap-1.5 w-full justify-center">
                        {/* Registered bar */}
                        <div
                          style={{ height: `${regHeight}px` }}
                          className="w-4 sm:w-5 bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-md transition-all group-hover:brightness-110 relative"
                          title={`Registered on ${item.date}: ${item.registered}`}
                        >
                          <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-blue-700 opacity-0 group-hover:opacity-100 transition">
                            {item.registered}
                          </span>
                        </div>
                        {/* Resolved bar */}
                        <div
                          style={{ height: `${resHeight}px` }}
                          className="w-4 sm:w-5 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-md transition-all group-hover:brightness-110 relative"
                          title={`Resolved on ${item.date}: ${item.resolved}`}
                        >
                          <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-emerald-700 opacity-0 group-hover:opacity-100 transition">
                            {item.resolved}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500 mt-1">
                        {item.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Department SLA Resolution Performance */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  Department Resolution Performance
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Resolution completion rates and unresolved caseload by municipal agency
                </p>
              </div>
              <button
                onClick={() => onSelectTab('departments')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                All Departments <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3.5">
              {departmentStats.map((dept) => (
                <div key={dept.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">
                      {dept.name} ({dept.code})
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">
                        {dept.resolvedComplaints}/{dept.totalComplaints} Resolved
                      </span>
                      {dept.overdueComplaints > 0 && (
                        <span className="text-[10px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded">
                          {dept.overdueComplaints} Overdue
                        </span>
                      )}
                      <span className="font-bold text-slate-900 w-10 text-right">
                        {dept.resolutionRate}%
                      </span>
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden flex">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        dept.resolutionRate >= 80 ? 'bg-emerald-500' :
                        dept.resolutionRate >= 50 ? 'bg-blue-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${dept.resolutionRate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Col: SLA Compliance & Priority Breakdown */}
        <div className="space-y-6">
          
          {/* SLA Compliance Gauge Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              SLA Compliance Scorecard
            </h3>

            {/* Circular Gauge */}
            <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#E2E8F0"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke={stats.slaComplianceRate >= 80 ? '#10B981' : stats.slaComplianceRate >= 60 ? '#3B82F6' : '#EF4444'}
                    strokeWidth="8"
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * (stats.slaComplianceRate || 85)) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-black text-slate-900">
                    {stats.slaComplianceRate || 85}%
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                    Compliance
                  </span>
                </div>
              </div>

              <div className="text-center mt-3 text-xs text-slate-600">
                <span className="font-semibold text-emerald-700">Right to Services Charter:</span>{' '}
                {stats.totalComplaints - (stats.overdueComplaints || 0)} of {stats.totalComplaints} grievances resolved within statutory SLA window.
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Active Officers</span>
                <span className="text-base font-bold text-slate-800">{stats.activeOfficersCount || 10}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Departments</span>
                <span className="text-base font-bold text-slate-800">{stats.totalDepartments || 6}</span>
              </div>
            </div>
          </div>

          {/* Priority Breakdown Cards */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-600" />
              Priority Severity Distribution
            </h3>

            <div className="space-y-2.5">
              {[
                { name: 'Critical', count: priorityBreakdown.Critical || 0, color: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', sla: '1 Day SLA' },
                { name: 'High', count: priorityBreakdown.High || 0, color: 'bg-orange-500', text: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200', sla: '3 Days SLA' },
                { name: 'Medium', count: priorityBreakdown.Medium || 0, color: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', sla: '5 Days SLA' },
                { name: 'Low', count: priorityBreakdown.Low || 0, color: 'bg-slate-400', text: 'text-slate-700', bg: 'bg-slate-50', border: 'border-slate-200', sla: '7 Days SLA' }
              ].map((p) => {
                const total = stats.totalComplaints || 1;
                const pct = Math.round((p.count / total) * 100);

                return (
                  <div
                    key={p.name}
                    onClick={() => {
                      if (onSelectFilter) onSelectFilter(p.name);
                      onSelectTab('complaints');
                    }}
                    className={`p-3 rounded-xl border ${p.border} ${p.bg} flex items-center justify-between cursor-pointer hover:scale-[1.01] transition`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${p.color}`} />
                      <div>
                        <div className={`text-xs font-bold ${p.text}`}>{p.name} Priority</div>
                        <div className="text-[10px] text-slate-500">{p.sla}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-extrabold text-slate-900">{p.count}</div>
                      <div className="text-[10px] text-slate-500">{pct}% caseload</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
