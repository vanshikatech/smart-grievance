import React, { useState } from 'react';
import {
  Users,
  Search,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  ClipboardList
} from 'lucide-react';

export default function CitizenManagement({
  citizens = [],
  onSelectCitizenComplaints
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCitizens = citizens.filter(c =>
    !searchTerm ||
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.ward.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5">
      
      {/* Header */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Registered Citizen Grievance Filers
          </h2>
          <p className="text-xs text-slate-500">
            Civic identity verified residents registered under Ward 42 and South Delhi jurisdiction
          </p>
        </div>

        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search citizen name, phone, email, ward..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Citizens Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCitizens.map((citizen) => (
          <div
            key={citizen.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3.5 hover:shadow-md transition"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-900 border border-blue-200 flex items-center justify-center font-bold text-sm shrink-0">
                  {citizen.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{citizen.name}</h3>
                  <span className="text-[10px] font-mono text-slate-400 font-bold">{citizen.id}</span>
                </div>
              </div>

              {citizen.isVerified && (
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                  <CheckCircle2 className="w-2.5 h-2.5" /> Verified
                </span>
              )}
            </div>

            <div className="space-y-1 text-xs pt-1 border-t border-slate-100">
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-mono">{citizen.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{citizen.email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{citizen.address || citizen.ward}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 flex items-center gap-1">
                <ClipboardList className="w-3.5 h-3.5 text-blue-600" />
                Total Lodged: <strong className="text-slate-800">{citizen.totalComplaints || 0}</strong>
              </span>

              <button
                onClick={() => onSelectCitizenComplaints(citizen.name)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                View Complaints →
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
