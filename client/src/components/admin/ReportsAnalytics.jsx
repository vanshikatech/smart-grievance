import React, { useState } from 'react';
import {
  BarChart3,
  Calendar,
  Printer,
  Download,
  Building2,
  UserCheck,
  CheckCircle2,
  Clock,
  AlertOctagon,
  TrendingUp,
  PieChart,
  FileSpreadsheet,
  Award
} from 'lucide-react';

export default function ReportsAnalytics({
  reportData = {},
  period = 'monthly',
  onPeriodChange,
  departmentId = 'All',
  onDepartmentChange,
  departments = [],
  isLoading = false
}) {
  const summary = reportData.summary || {
    totalComplaints: 0,
    resolvedComplaints: 0,
    overdueComplaints: 0,
    escalatedComplaints: 0,
    resolutionRate: 0,
    slaComplianceRate: 0
  };

  const categoryAnalytics = reportData.categoryAnalytics || [];
  const departmentReports = reportData.departmentReports || [];
  const officerReports = reportData.officerReports || [];

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const headers = ["Department", "Code", "Nodal Officer", "Total Grievances", "Resolved", "Overdue", "Resolution Rate %", "SLA Compliance %"];
    const rows = departmentReports.map(d => [
      `"${d.departmentName}"`,
      `"${d.code}"`,
      `"${d.nodalOfficer}"`,
      d.totalInWindow,
      d.resolvedInWindow,
      d.overdueInWindow,
      `${d.resolutionRate}%`,
      `${d.slaComplianceRate}%`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Smart_Grievance_Report_${period}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Controls Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-purple-600" />
            Civic Redressal Reports & Statutory Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Delhi Right to Citizen Services Act compliance scorecards, officer rankings, and category distributions
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Period selector */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            {['daily', 'weekly', 'monthly'].map((p) => (
              <button
                key={p}
                onClick={() => onPeriodChange(p)}
                className={`px-3 py-1.5 rounded-lg capitalize transition ${
                  period === p
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Department Filter */}
          <select
            value={departmentId}
            onChange={(e) => onDepartmentChange(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-purple-500"
          >
            <option value="All">All Municipal Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          {/* Print & Export Actions */}
          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>CSV Export</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Summary Scorecards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Grievance Intake</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{summary.totalComplaints}</div>
          <span className="text-[11px] text-slate-500 capitalize">{period} registration total</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">Resolution Rate</span>
          <div className="text-2xl font-black text-emerald-700 mt-1">{summary.resolutionRate}%</div>
          <span className="text-[11px] text-slate-500">{summary.resolvedComplaints} of {summary.totalComplaints} resolved</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-200 shadow-xs">
          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">SLA Compliance</span>
          <div className="text-2xl font-black text-blue-700 mt-1">{summary.slaComplianceRate}%</div>
          <span className="text-[11px] text-slate-500">Statutory deadline met</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-red-200 shadow-xs">
          <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider block">SLA Breached / Overdue</span>
          <div className="text-2xl font-black text-red-700 mt-1">{summary.overdueComplaints}</div>
          <span className="text-[11px] text-slate-500">{summary.escalatedComplaints} escalated to nodal</span>
        </div>
      </div>

      {/* 1. Department-wise Resolution Report Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wide flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-600" />
            Department Resolution & SLA Compliance Table ({period})
          </h3>
          <span className="text-[11px] text-slate-500 font-medium">NCT of Delhi Ward 42</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Department & Nodal Authority</th>
                <th className="py-3 px-4 text-center">Total In Period</th>
                <th className="py-3 px-4 text-center">Resolved</th>
                <th className="py-3 px-4 text-center">Overdue</th>
                <th className="py-3 px-4">Resolution Progress</th>
                <th className="py-3 px-4 text-right">SLA Compliance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {departmentReports.map((d) => (
                <tr key={d.departmentId} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{d.departmentName}</div>
                    <div className="text-[10px] text-slate-400">Nodal: {d.nodalOfficer}</div>
                  </td>

                  <td className="py-3 px-4 text-center font-bold text-slate-800">
                    {d.totalInWindow}
                  </td>

                  <td className="py-3 px-4 text-center font-bold text-emerald-700">
                    {d.resolvedInWindow}
                  </td>

                  <td className="py-3 px-4 text-center font-bold text-red-600">
                    {d.overdueInWindow}
                  </td>

                  <td className="py-3 px-4 w-44">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-semibold text-slate-600">
                        <span>{d.resolutionRate}% Rate</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full ${
                            d.resolutionRate >= 80 ? 'bg-emerald-500' :
                            d.resolutionRate >= 50 ? 'bg-blue-600' : 'bg-amber-500'
                          }`}
                          style={{ width: `${d.resolutionRate}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-4 text-right font-extrabold text-slate-900">
                    {d.slaComplianceRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grid: Category Analytics & Officer Rankings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Category Analytics */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
            <PieChart className="w-4 h-4 text-purple-600" />
            Complaint Category Distribution
          </h3>

          <div className="space-y-3">
            {categoryAnalytics.map((cat, idx) => (
              <div key={idx} className="space-y-1 text-xs">
                <div className="flex items-center justify-between font-semibold">
                  <span className="text-slate-800">{cat.category}</span>
                  <span className="text-slate-500">{cat.count} Grievances ({cat.percentage}%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${cat.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Officer Performance League Table */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            Top Performing Officers
          </h3>

          <div className="space-y-3">
            {officerReports.slice(0, 5).map((o, idx) => (
              <div
                key={o.id}
                className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 font-black text-[11px] flex items-center justify-center">
                    #{idx + 1}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">{o.name}</div>
                    <div className="text-[10px] text-slate-400">{o.designation} • {o.departmentName}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-bold text-emerald-700 text-sm">{o.performanceScore}% Score</div>
                  <div className="text-[10px] text-slate-500">{o.resolvedComplaints} Resolved • {o.activeComplaints} Active</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
