import React, { useState } from 'react';
import {
  UserCheck,
  Plus,
  Search,
  Building2,
  Phone,
  Mail,
  Shield,
  Clock,
  CheckCircle2,
  XCircle,
  AlertOctagon,
  TrendingUp,
  SlidersHorizontal,
  X,
  Eye
} from 'lucide-react';

export default function OfficerManagement({
  officers = [],
  departments = [],
  onCreateOfficer,
  onUpdateOfficer,
  onToggleStatus,
  onViewOfficerDossier,
  isLoading = false
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingOfficer, setEditingOfficer] = useState(null);
  const [viewingOfficer, setViewingOfficer] = useState(null);

  // New Officer Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    designation: '',
    departmentId: departments[0]?.id || '',
    ward: 'Ward 42 - Greater Kailash / Kalkaji',
    role: 'officer'
  });

  const filteredOfficers = officers.filter(o => {
    const matchSearch = !searchTerm ||
      o.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.designation.toLowerCase().includes(searchTerm.toLowerCase());
    const matchDept = deptFilter === 'All' || o.departmentId === deptFilter;
    const matchStatus = statusFilter === 'All' || o.status.toLowerCase() === statusFilter.toLowerCase();
    return matchSearch && matchDept && matchStatus;
  });

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      await onCreateOfficer(formData);
      setShowAddModal(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        designation: '',
        departmentId: departments[0]?.id || '',
        ward: 'Ward 42 - Greater Kailash / Kalkaji',
        role: 'officer'
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingOfficer) return;
    try {
      await onUpdateOfficer(editingOfficer.id, editingOfficer);
      setEditingOfficer(null);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Top Header & Actions */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-600" />
            Civic Field & Nodal Officers Roster
          </h2>
          <p className="text-xs text-slate-500">
            Monitor officer capacities, track performance SLAs, and assign departmental jurisdictions
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add New Officer
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search officer name, email, designation..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
          >
            <option value="All">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active Duty</option>
            <option value="Inactive">Inactive / Suspended</option>
          </select>
        </div>
      </div>

      {/* Officer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredOfficers.map((officer) => {
          const capacityPct = Math.min(100, Math.round(((officer.activeComplaintsCount || 0) / 10) * 100));
          const isOverloaded = officer.activeComplaintsCount >= 5;

          return (
            <div
              key={officer.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition p-5 space-y-4 relative flex flex-col justify-between"
            >
              <div>
                {/* Officer Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-900 border border-blue-200 flex items-center justify-center font-bold text-sm shrink-0">
                      {officer.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 leading-tight">
                        {officer.name}
                      </h3>
                      <span className="text-[11px] text-blue-700 font-medium">
                        {officer.designation}
                      </span>
                    </div>
                  </div>

                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                    officer.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>
                    {officer.status}
                  </span>
                </div>

                {/* Department Info */}
                <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-1 text-xs">
                  <div className="text-slate-600 font-medium flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{officer.departmentName}</span>
                  </div>
                  <div className="text-slate-500 text-[11px] flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{officer.email}</span>
                  </div>
                  <div className="text-slate-500 text-[11px] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{officer.phone}</span>
                  </div>
                </div>

                {/* Performance & Workload Metrics */}
                <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Current Workload:</span>
                    <span className={`font-bold ${isOverloaded ? 'text-orange-600' : 'text-slate-800'}`}>
                      {officer.activeComplaintsCount || 0} Active Grievances
                    </span>
                  </div>
                  
                  {/* Capacity Bar */}
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        capacityPct > 70 ? 'bg-orange-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${capacityPct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Performance Score</span>
                      <strong className="text-emerald-700 font-bold">{officer.performanceScore || 90}% Rating</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Resolved Total</span>
                      <strong className="text-slate-800">{officer.resolvedComplaintsCount || 0} Closed</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => setViewingOfficer(officer)}
                  className="px-2.5 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-xs font-semibold transition flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5 text-blue-600" /> Dossier
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setEditingOfficer(officer)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onToggleStatus(officer.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                      officer.status === 'Active'
                        ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                    }`}
                  >
                    {officer.status === 'Active' ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Officer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="p-4 bg-gradient-to-r from-[#0B2545] to-[#134074] text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Register New Officer Profile</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded text-white/70 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Full Name & Title *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Er. Devendra Joshi"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Official Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="d.joshi@delhi.gov.in"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Contact Phone *</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98111 00000"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Designation *</label>
                <input
                  type="text"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  placeholder="e.g. Executive Engineer (Civic Drainage)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Department Assignment *</label>
                <select
                  value={formData.departmentId}
                  onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  required
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                  ))}
                </select>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded-lg text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold"
                >
                  Register Officer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Officer Modal */}
      {editingOfficer && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="p-4 bg-gradient-to-r from-[#0B2545] to-[#134074] text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Edit Officer: {editingOfficer.name}</h3>
              <button onClick={() => setEditingOfficer(null)} className="p-1 rounded text-white/70 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Designation</label>
                <input
                  type="text"
                  value={editingOfficer.designation}
                  onChange={(e) => setEditingOfficer({ ...editingOfficer, designation: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Reassign Department</label>
                <select
                  value={editingOfficer.departmentId}
                  onChange={(e) => setEditingOfficer({ ...editingOfficer, departmentId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  required
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Phone</label>
                  <input
                    type="text"
                    value={editingOfficer.phone}
                    onChange={(e) => setEditingOfficer({ ...editingOfficer, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Ward Jurisdiction</label>
                  <input
                    type="text"
                    value={editingOfficer.ward}
                    onChange={(e) => setEditingOfficer({ ...editingOfficer, ward: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingOfficer(null)}
                  className="px-4 py-2 border rounded-lg text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Officer Dossier Modal */}
      {viewingOfficer && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="p-4 bg-gradient-to-r from-[#0B2545] to-[#134074] text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">{viewingOfficer.name}</h3>
                <span className="text-[11px] text-blue-200">{viewingOfficer.designation}</span>
              </div>
              <button onClick={() => setViewingOfficer(null)} className="p-1 rounded text-white/70 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 border border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-500">Department:</span>
                  <strong className="text-slate-800">{viewingOfficer.departmentName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Official Email:</span>
                  <span className="text-slate-800">{viewingOfficer.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Phone:</span>
                  <span className="text-slate-800">{viewingOfficer.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Ward:</span>
                  <span className="text-slate-800">{viewingOfficer.ward}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Service Joined:</span>
                  <span className="text-slate-800">{viewingOfficer.joinedDate || '2023-01-01'}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                  <span className="text-[10px] text-blue-600 uppercase font-bold block">Active</span>
                  <strong className="text-base text-blue-900">{viewingOfficer.activeComplaintsCount || 0}</strong>
                </div>
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                  <span className="text-[10px] text-emerald-600 uppercase font-bold block">Resolved</span>
                  <strong className="text-base text-emerald-900">{viewingOfficer.resolvedComplaintsCount || 0}</strong>
                </div>
                <div className="p-3 bg-purple-50 rounded-xl border border-purple-100">
                  <span className="text-[10px] text-purple-600 uppercase font-bold block">Score</span>
                  <strong className="text-base text-purple-900">{viewingOfficer.performanceScore || 90}%</strong>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setViewingOfficer(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-semibold"
                >
                  Close Dossier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
