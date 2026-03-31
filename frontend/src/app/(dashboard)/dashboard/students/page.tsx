"use client";

import { useEffect, useState } from "react";
import { Search, GraduationCap, ChevronRight, Filter, AlertCircle } from "lucide-react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function StudentsPage() {
  const [list, setList] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [errorObj, setErrorObj] = useState<string | null>(null);

  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!t) { window.location.href = "/login"; return; }
    
    fetch(`${API_URL}/students`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) {
          // If backend returns { message: "Unauthorized" }
          setErrorObj((data as any).message || "Access Restricted");
        } else {
          setList(data);
        }
      })
      .catch((e) => setErrorObj(e.message));
  }, []);

  if (errorObj) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-red-50/50 border border-red-100 rounded-2xl max-w-2xl mx-auto mt-12 text-center">
        <AlertCircle size={48} className="text-red-400 mb-4" />
        <h2 className="text-xl font-bold text-red-800 mb-2">Directory Access Blocked</h2>
        <p className="text-red-600 font-medium">{errorObj}</p>
        <p className="text-sm text-red-500 mt-4 max-w-sm">
          Your current role profile does not have clearance to view the complete student directory. Please check your personal dashboard overview instead.
        </p>
        <Link href="/dashboard" className="mt-8 bg-red-600 text-white px-6 py-2 rounded-lg font-semibold shadow hover:bg-red-700 transition">Return to Dashboard</Link>
      </div>
    );
  }

  const filtered = list.filter(stu => 
    (stu.first_name + " " + stu.last_name).toLowerCase().includes(search.toLowerCase()) ||
    stu.id.toString().includes(search)
  );

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-border shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><GraduationCap size={24} /></div>
            Global Student Directory
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium ml-12">Administrate and search across {list.length} total enrolled scholars.</p>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3.5 top-2.5 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search ID or name..."
              className="pl-10 pr-4 py-2 w-full sm:w-64 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white shadow-inner focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all text-sm font-semibold text-slate-800"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="bg-white border border-slate-200 text-slate-700 hover:text-indigo-600 hover:border-indigo-200 rounded-xl px-4 py-2 transition-all shadow-sm hover:shadow flex items-center gap-2 text-sm font-bold">
            <Filter size={16} /> Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
        {filtered.map((s) => (
          <Link href={`/dashboard/students/${s.id}`} key={s.id}>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-indigo-300 transition-all duration-300 overflow-hidden group flex flex-col h-full cursor-pointer">
              
              <div className="p-6 flex flex-col items-center text-center flex-grow relative">
                {/* Status dot */}
                <div className={`absolute top-4 right-4 w-3 h-3 rounded-full border-2 border-white shadow-sm ${s.status === 'Active' ? 'bg-green-500' : 'bg-slate-400'}`}></div>
                
                {/* Avatar Bubble */}
                <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center text-2xl font-black text-slate-700 uppercase mb-4 border border-slate-200 shadow-inner group-hover:bg-indigo-50 group-hover:text-indigo-600 group-hover:border-indigo-200 transition-colors">
                  {s.first_name[0]}{s.last_name[0]}
                </div>
                
                <h3 className="text-lg font-extrabold text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors">
                  {s.first_name} {s.last_name}
                </h3>
                
                <p className="text-xs uppercase font-extrabold tracking-widest text-indigo-500/80 mt-1 mb-6">
                  ID #{s.id}
                </p>

                {/* Badges Layout */}
                <div className="w-full grid grid-cols-2 gap-2 text-left mt-auto">
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 flex flex-col justify-center">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Status</span>
                    <span className={`text-xs font-bold ${s.status === 'Active' ? 'text-green-600' : 'text-slate-600'}`}>
                      {s.status || "Enrolled"}
                    </span>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 flex flex-col justify-center">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Year</span>
                    <span className="text-xs font-bold text-slate-700">
                      {s.enrollment_date ? new Date(s.enrollment_date).getFullYear() : '2023'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="bg-slate-50/80 border-t border-slate-100 p-3.5 flex justify-between items-center px-6 transition-colors group-hover:bg-indigo-600 group-hover:border-indigo-600">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500 group-hover:text-indigo-50 transition-colors">
                  View Profile
                </span>
                <ChevronRight size={16} className="text-slate-400 group-hover:text-white transition-colors" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && !errorObj && (
        <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <div className="inline-flex w-16 h-16 bg-slate-50 text-slate-400 rounded-full items-center justify-center mb-4 border border-slate-100">
            <Search size={28} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 tracking-tight mb-2">No Scholars Found</h3>
          <p className="text-slate-500 font-medium">Verify your search query or reset active filters.</p>
        </div>
      )}
    </div>
  );
}
