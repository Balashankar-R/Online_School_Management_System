"use client";

import { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
    Area,
  AreaChart
} from "recharts";
import { BookOpen, GraduationCap, TrendingUp, AlertCircle, Search, Edit2, Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function GradesPage() {
  const [list, setList] = useState<any[]>([]);
  const [statsList, setStatsList] = useState<any[]>([]);
  const [series, setSeries] = useState<{ student: { id: number; name: string } | null; points: any[] } | null>(null);
  const [errorObj, setErrorObj] = useState<string | null>(null);
  const [studentId, setStudentId] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [role, setRole] = useState("Admin");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ student_id: "", assignment_id: "", marks_obtained: "", reason: "" });
  const [isSaving, setIsSaving] = useState(false);

  const fetchGrades = useCallback(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!t) return;
    
    // Fetch individual/filtered grades
    const url = studentId ? `${API_URL}/grades?student_id=${studentId}` : `${API_URL}/grades`;
    fetch(url, { 
      headers: { Authorization: `Bearer ${t}`, 'Cache-Control': 'no-cache, no-store, must-revalidate', 'Pragma': 'no-cache' },
      cache: 'no-store'
    })
      .then((r) => r.json())
      .then((data) => setList(Array.isArray(data) ? data : []))
      .catch((e) => setErrorObj(e.message));

    // Fetch per-student curve when Student (default) or when staff/admin applies filter.
    const wantsSeries = role === "Student" || Boolean(studentId);
    if (wantsSeries) {
      const seriesUrl = studentId ? `${API_URL}/grades/series?student_id=${studentId}` : `${API_URL}/grades/series`;
      fetch(seriesUrl, {
        headers: { Authorization: `Bearer ${t}`, 'Cache-Control': 'no-cache, no-store, must-revalidate', 'Pragma': 'no-cache' },
        cache: 'no-store'
      })
        .then((r) => r.json())
        .then((data) => setSeries(data && Array.isArray(data.points) ? data : { student: null, points: [] }))
        .catch(() => setSeries({ student: null, points: [] }));
      setStatsList([]);
    } else {
      // Global test stats (admin/staff default view)
      fetch(`${API_URL}/grades/stats`, { 
        headers: { Authorization: `Bearer ${t}`, 'Cache-Control': 'no-cache, no-store, must-revalidate', 'Pragma': 'no-cache' },
        cache: 'no-store'
      })
        .then((r) => r.json())
        .then((data) => setStatsList(Array.isArray(data) ? data : []))
        .catch(() => {});
      setSeries(null);
    }
  }, [role, studentId]);

  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!t) { window.location.href = "/login"; return; }
    
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      setRole(payload.role || "Admin");
    } catch(e) {}
  }, []);

  useEffect(() => {
    fetchGrades();
  }, [fetchGrades]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const t = localStorage.getItem("token");
    try {
      const url = modalMode === "add" ? `${API_URL}/grades` : `${API_URL}/grades/${editId}`;
      const method = modalMode === "add" ? "POST" : "PUT";
      const payload = modalMode === "add" 
        ? { student_id: Number(formData.student_id), assignment_id: Number(formData.assignment_id), marks_obtained: Number(formData.marks_obtained), reason: formData.reason }
        : { marks_obtained: Number(formData.marks_obtained), reason: formData.reason };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Failed to save grade");
      
      setIsModalOpen(false);
      fetchGrades();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const openAddModal = () => {
    setModalMode("add");
    setFormData({ student_id: "", assignment_id: "", marks_obtained: "", reason: "" });
    setIsModalOpen(true);
  };

  const openEditModal = (r: any) => {
    setModalMode("edit");
    setEditId(r.id);
    setFormData({ student_id: String(r.student_id), assignment_id: String(r.assignment_id), marks_obtained: String(r.marks_obtained), reason: "" });
    setIsModalOpen(true);
  };

  // Class Average processing - using global statsList
  const averageData = statsList
    .sort((a,b) => Number(a.assignment_id) - Number(b.assignment_id))
    .map(stat => {
      // Find if student has score in 'list'
      const studentGrades = list.filter(g => g.assignment_id === stat.assignment_id);
      const isFiltered = studentId || role === "Student";
      const studentScore = isFiltered && studentGrades.length > 0
          ? Number(studentGrades[0].marks_obtained).toFixed(2) 
          : null;

      return {
        assignment: `A${stat.assignment_id}`,
        fullName: `Test ${stat.assignment_id}`,
        average: Number(stat.average),
        high: Number(stat.high),
        low: Number(stat.low),
        studentScore: studentScore ? Number(studentScore) : undefined
      };
    }).slice(0, 15);

  const seriesData = (series?.points || []).map((p: any) => ({
    assignment: p.assignment,
    fullName: p.title || p.assignment,
    score: Number(p.score ?? 0),
    max: Number(p.max_marks ?? 100),
    due: p.due_date || null
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-700 p-4 rounded-xl shadow-2xl text-white">
          <p className="font-bold border-b border-slate-700 pb-2 mb-3 text-sm">{data.fullName}</p>
          <div className="space-y-1">
            {"score" in data ? (
              <>
                <p className="text-xs font-semibold flex justify-between gap-6">
                  <span className="text-emerald-400">Score:</span>
                  <span className="text-white">{data.score}%</span>
                </p>
                {data.due && (
                  <p className="text-xs font-semibold flex justify-between gap-6">
                    <span className="text-slate-400">Due:</span>
                    <span className="text-white">{String(data.due).slice(0, 10)}</span>
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="text-xs font-semibold flex justify-between gap-6">
                  <span className="text-purple-400">Class Average:</span>
                  <span className="text-white">{data.average}%</span>
                </p>
                {data.studentScore !== undefined && (
                  <p className="text-xs font-semibold flex justify-between gap-6">
                    <span className="text-emerald-400">Student Score:</span>
                    <span className="text-white">{data.studentScore}%</span>
                  </p>
                )}
                <p className="text-xs font-semibold flex justify-between gap-6">
                  <span className="text-blue-400">Highest Score:</span>
                  <span className="text-white">{data.high}%</span>
                </p>
                <p className="text-xs font-semibold flex justify-between gap-6">
                  <span className="text-red-400">Lowest Score:</span>
                  <span className="text-white">{data.low}%</span>
                </p>
              </>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-border shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><BookOpen size={24} /></div>
            Student Grades
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium ml-12">View your academic performance across all tests.</p>
        </div>

        {role !== "Student" && (
          <div className="flex items-center gap-3 bg-slate-50 p-2 border border-border/80 rounded-xl shadow-sm">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-2">Filter UID</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 text-slate-400" size={16} />
              <input
                type="text"
                className="pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500/20 bg-white border border-slate-200 rounded-lg text-sm font-bold w-28 md:w-36 transition"
                value={inputValue}
                placeholder="e.g. 1"
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && setStudentId(inputValue)}
              />
            </div>
            <button 
              onClick={() => setStudentId(inputValue)}
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg px-6 py-2 font-bold text-sm transition-all shadow hover:shadow-md"
            >
              Filter
            </button>
            {role === "Staff" && (
              <button 
                onClick={openAddModal}
                className="bg-slate-800 hover:bg-slate-900 text-white rounded-lg px-4 py-2 font-bold text-sm transition-all shadow hover:shadow-md flex items-center gap-2"
              >
                <Plus size={16} /> Add Grade
              </button>
            )}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 lg:p-8">
        <h2 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2">
          <TrendingUp className="text-purple-600" size={20} /> Performance Curve
        </h2>
        <div className="h-80 w-full relative">
          {(role === "Student" || studentId) ? (
            seriesData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={seriesData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="assignment"
                    tick={{ fontSize: 13, fill: "#64748b", fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                    dy={10}
                  />
                  <YAxis
                    tick={{ fontSize: 13, fill: "#64748b", fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 100]}
                    dx={-10}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#cbd5e1', strokeWidth: 2, strokeDasharray: '4 4' }} />
                  <Legend />
                  <Line
                    type="monotone"
                    name={series?.student?.name ? `${series.student.name} Score` : "Student Score"}
                    dataKey="score"
                    stroke="#10b981"
                    strokeWidth={4}
                    dot={{ r: 5, strokeWidth: 3, fill: "#fff", stroke: '#10b981' }}
                    activeDot={{ r: 8, strokeWidth: 0, fill: '#10b981' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                <AlertCircle size={32} className="mb-2 opacity-50" />
                <span className="font-semibold">No grades found for this student.</span>
              </div>
            )
          ) : averageData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={averageData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                <defs>
                  <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="assignment" 
                  tick={{ fontSize: 13, fill: "#64748b", fontWeight: 600 }} 
                  axisLine={false} 
                  tickLine={false}
                  dy={10}
                />
                <YAxis 
                  tick={{ fontSize: 13, fill: "#64748b", fontWeight: 600 }} 
                  axisLine={false} 
                  tickLine={false} 
                  domain={[0, 100]} 
                  dx={-10}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#cbd5e1', strokeWidth: 2, strokeDasharray: '4 4' }} />
                <Area 
                  type="monotone" 
                  name="Class Average"
                  dataKey="average" 
                  stroke="#8B5CF6" 
                  strokeWidth={4}
                  fillOpacity={1}
                  fill="url(#colorAvg)"
                  activeDot={{ r: 8, strokeWidth: 0, fill: '#8B5CF6' }} 
                  dot={{ r: 5, strokeWidth: 3, fill: "#fff", stroke: '#8B5CF6' }}
                />
                <Line
                  type="monotone"
                  name="Student Score"
                  dataKey="studentScore"
                  stroke="#10b981"
                  strokeWidth={4}
                  dot={{ r: 5, strokeWidth: 3, fill: "#fff", stroke: '#10b981' }}
                  activeDot={{ r: 8, strokeWidth: 0, fill: '#10b981' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
               <AlertCircle size={32} className="mb-2 opacity-50" />
               <span className="font-semibold">No grades found.</span>
             </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
           <h2 className="text-lg font-extrabold text-slate-800">Grade Directory</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left bg-slate-50">
                <th className="py-4 pl-6 pr-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Record ID</th>
                <th className="py-4 pr-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Student UID</th>
                <th className="py-4 pr-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Test</th>
                <th className="py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Score</th>
                <th className="py-4 pr-6 font-bold text-slate-500 uppercase tracking-wider text-xs text-right">Feedback</th>
                {role === "Staff" && <th className="py-4 pr-6 font-bold text-slate-500 uppercase tracking-wider text-xs text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((r) => {
                const marks = Number(r.marks_obtained);
                const isFail = marks < 60;
                
                return (
                  <tr key={r.id} className="hover:bg-indigo-50/40 transition-colors group cursor-default">
                    <td className="py-4 pl-6 pr-4 font-mono font-medium text-slate-400 group-hover:text-indigo-400">#{r.id}</td>
                    <td className="py-4 pr-4">
                      <span className="font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">UID: {r.student_id}</span>
                    </td>
                    <td className="py-4 pr-4 font-semibold text-slate-600">Test A{r.assignment_id}</td>
                    <td className={`py-4 font-black ${isFail ? 'text-red-600' : 'text-slate-800'}`}>
                      {marks.toFixed(2)}%
                    </td>
                    <td className="py-4 pr-6 text-right">
                      {marks >= 90 ? (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold text-[11px] uppercase tracking-wider shadow-sm">
                           Excellent
                        </div>
                      ) : marks >= 75 ? (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-extrabold text-[11px] uppercase tracking-wider shadow-sm">
                           Valid
                        </div>
                      ) : marks >= 60 ? (
                         <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-extrabold text-[11px] uppercase tracking-wider shadow-sm">
                           Marginal
                         </div>
                      ) : (
                         <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 font-extrabold text-[11px] uppercase tracking-wider shadow-sm">
                           Critical (F)
                         </div>
                      )}
                    </td>
                    {role === "Staff" && (
                      <td className="py-4 pr-6 text-right">
                        <button onClick={() => openEditModal(r)} className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition">
                          <Edit2 size={16} />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {list.length === 0 && (
            <div className="py-16 text-center">
               <GraduationCap size={48} className="mx-auto text-slate-200 mb-4" />
               <p className="font-bold text-slate-600">No grades found.</p>
            </div>
          )}
        </div>
      </div>
      
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalMode === "add" ? "Add New Grade" : "Modify Grade"}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input 
            label="Student UID" 
            value={formData.student_id} 
            onChange={e => setFormData({...formData, student_id: e.target.value})} 
            placeholder="e.g. 1" 
            required 
            disabled={modalMode === "edit"}
            type="number"
          />
          <Input 
            label="Test ID" 
            value={formData.assignment_id} 
            onChange={e => setFormData({...formData, assignment_id: e.target.value})} 
            placeholder="e.g. 1" 
            required 
            disabled={modalMode === "edit"}
            type="number"
          />
          <Input 
            label="Marks Obtained" 
            value={formData.marks_obtained} 
            onChange={e => setFormData({...formData, marks_obtained: e.target.value})} 
            placeholder="e.g. 85.50" 
            required 
            type="number" 
            step="0.01"
          />
          <Input 
            label="Reason for Modification" 
            value={formData.reason} 
            onChange={e => setFormData({...formData, reason: e.target.value})} 
            placeholder="e.g. Updating score after medical extension" 
            required 
          />
          <button 
            type="submit" 
            disabled={isSaving}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-xl shadow-md transition-colors disabled:opacity-70 mt-4"
          >
            {isSaving ? "Saving..." : modalMode === "add" ? "Create Grade Record" : "Save Changes"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
