import React, { useState } from 'react';
import {
  Building2,
  Plus,
  UserCheck,
  Clock,
  CheckCircle2,
  AlertOctagon,
  TrendingUp,
  X,
  Phone,
  Mail,
  Edit,
  FolderOpen,
  ChevronRight
} from 'lucide-react';

export default function DepartmentManagement({
  departments = [],
  officers = [],
  onCreateDepartment,
  onUpdateDepartment,
  onSelectDeptForComplaints
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    nodalOfficer: '',
    contact: '',
    phone: '',
    slaStandardDays: 3,
    categories: '',
    budget: '₹ 25.0 Cr'
  });

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      const categoriesList = formData.categories
        ? formData.categories.split(',').map(s => s.trim()).filter(Boolean)
        : ['General Inquiries'];

      await onCreateDepartment({
        ...formData,
        categories: categoriesList
      });
      setShowAddModal(false);
      setFormData({
        name: '',
        code: '',
        nodalOfficer: '',
        contact: '',
        phone: '',
        slaStandardDays: 3,
        categories: '',
        budget: '₹ 25.0 Cr'
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingDept) return;
    try {
      await onUpdateDepartment(editingDept.id, editingDept);
      setEditingDept(null);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Header & Add Department Button */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            Civic Departments & Nodal Officer Authorities
          </h2>
          <p className="text-xs text-slate-500">
            Configure statutory resolution SLAs, nodal appointments, and department performance targets
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Department
        </button>
      </div>

      {/* Department Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {departments.map((dept) => {
          const resolutionRate = dept.resolutionRate !== undefined ? dept.resolutionRate : 85;

          return (
            <div
              key={dept.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition p-5 space-y-4 flex flex-col justify-between"
            >
              <div>
                {/* Department Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center font-bold text-xs shrink-0">
                      {dept.code}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 leading-snug">
                        {dept.name}
                      </h3>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {dept.id}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Nodal Officer Contact */}
                <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Appointed Nodal Officer</span>
                    <strong className="text-slate-800 font-semibold">{dept.nodalOfficer}</strong>
                  </div>
                  <div className="text-slate-500 text-[11px] flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{dept.contact}</span>
                  </div>
                  {dept.phone && (
                    <div className="text-slate-500 text-[11px] flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{dept.phone}</span>
                    </div>
                  )}
                </div>

                {/* Performance & SLA Metrics Box */}
                <div className="mt-4 p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">SLA Resolution Rate:</span>
                    <span className="font-extrabold text-slate-900">{resolutionRate}%</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        resolutionRate >= 80 ? 'bg-emerald-500' :
                        resolutionRate >= 50 ? 'bg-blue-600' : 'bg-amber-500'
                      }`}
                      style={{ width: `${resolutionRate}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
                    <div className="p-1.5 bg-white rounded-lg border border-slate-100">
                      <span className="text-[10px] text-slate-400 block font-bold">Total</span>
                      <strong className="text-slate-800">{dept.totalComplaints || 0}</strong>
                    </div>
                    <div className="p-1.5 bg-white rounded-lg border border-slate-100">
                      <span className="text-[10px] text-emerald-600 block font-bold">Resolved</span>
                      <strong className="text-emerald-700">{dept.resolvedComplaints || 0}</strong>
                    </div>
                    <div className="p-1.5 bg-white rounded-lg border border-slate-100">
                      <span className="text-[10px] text-red-600 block font-bold">Overdue</span>
                      <strong className="text-red-700">{dept.overdueComplaints || 0}</strong>
                    </div>
                  </div>
                </div>

                {/* SLA Standard and Officers */}
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span className="flex items-center gap-1 font-semibold text-blue-700">
                    <Clock className="w-3.5 h-3.5" /> SLA: {dept.slaStandardDays || 3} Days
                  </span>
                  <span>{dept.activeOfficersCount || 2} Active Officers</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => onSelectDeptForComplaints(dept.id)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  View Grievances <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setEditingDept(dept)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition flex items-center gap-1"
                >
                  <Edit className="w-3 h-3 text-slate-500" /> Edit Nodal
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Department Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="p-4 bg-gradient-to-r from-[#0B2545] to-[#134074] text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Add Municipal Department</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded text-white/70 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Department Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Urban Forestry & Parks Division"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Code *</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="UFPD"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Charter SLA (Days) *</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={formData.slaStandardDays}
                    onChange={(e) => setFormData({ ...formData, slaStandardDays: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Nodal Officer Name & Rank *</label>
                <input
                  type="text"
                  value={formData.nodalOfficer}
                  onChange={(e) => setFormData({ ...formData, nodalOfficer: e.target.value })}
                  placeholder="Er. Anand Swaroop, Superintendent Engineer"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Contact Email *</label>
                  <input
                    type="email"
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    placeholder="nodal-parks@delhi.gov.in"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Helpdesk Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 11 2345 6789"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Handled Categories (comma separated)</label>
                <input
                  type="text"
                  value={formData.categories}
                  onChange={(e) => setFormData({ ...formData, categories: e.target.value })}
                  placeholder="Dangerous Trees, Park Maintenance, Overgrown Bushes"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />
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
                  Create Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Department Modal */}
      {editingDept && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="p-4 bg-gradient-to-r from-[#0B2545] to-[#134074] text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Update Department: {editingDept.name}</h3>
              <button onClick={() => setEditingDept(null)} className="p-1 rounded text-white/70 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Nodal Officer Name</label>
                <input
                  type="text"
                  value={editingDept.nodalOfficer}
                  onChange={(e) => setEditingDept({ ...editingDept, nodalOfficer: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={editingDept.contact}
                    onChange={(e) => setEditingDept({ ...editingDept, contact: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Standard SLA Days</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={editingDept.slaStandardDays}
                    onChange={(e) => setEditingDept({ ...editingDept, slaStandardDays: parseInt(e.target.value, 10) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={editingDept.phone || ''}
                  onChange={(e) => setEditingDept({ ...editingDept, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingDept(null)}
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

    </div>
  );
}
