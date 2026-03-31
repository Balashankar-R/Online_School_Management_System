"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";
import { CalendarCheck, AlertCircle, CheckCircle, XCircle, Clock, Search, Edit2, Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const COLORS = ["#10B981", "#EF4444", "#F59E0B", "#6366F1"];

export default function AttendancePage() {
  const [list, setList] = useState<any[]>([]);
  const [errorObj, setErrorObj] = useState<string | null>(null);
  const [studentId, setStudentId] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [role, setRole] = useState("Admin");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ student_id: "", class_id: "", date: "", status: "Present", reason: "" });
  const [isSaving, setIsSaving] = useState(false);

  const fetchAttendance = () => {
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!t) return;
    const url = studentId ? `${API_URL}/attendance?student_id=${studentId}` : `${API_URL}/attendance`;
    fetch(url, { 
      headers: { Authorization: `Bearer ${t}`, 'Cache-Control': 'no-cache, no-store, must-revalidate', 'Pragma': 'no-cache' },
      cache: 'no-store'
    })
      .then((r) => r.json())
      .then((data) => setList(Array.isArray(data) ? data : []))
      .catch((e) => setErrorObj(e.message));
  };

  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!t) { window.location.href = "/login"; return; }
    
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      setRole(payload.role || "Admin");
    } catch(e) {}
  }, []);

  useEffect(() => {
    fetchAttendance();
  }, [studentId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const t = localStorage.getItem("token");
    try {
      const url = modalMode === "add" ? `${API_URL}/attendance` : `${API_URL}/attendance/${editId}`;
      const method = modalMode === "add" ? "POST" : "PUT";
      const payload = modalMode === "add" 
        ? { student_id: Number(formData.student_id), class_id: Number(formData.class_id), date: formData.date, status: formData.status, reason: formData.reason }
        : { status: formData.status, reason: formData.reason };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Failed to save attendance");
      
      setIsModalOpen(false);
      fetchAttendance();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const openAddModal = () => {
    setModalMode("add");
    setFormData({ student_id: "", class_id: "1", date: new Date().toISOString().split('T')[0], status: "Present", reason: "" });
    setIsModalOpen(true);
  };

  const openEditModal = (r: any) => {
    setModalMode("edit");
    setEditId(r.id);
    setFormData({ student_id: String(r.student_id), class_id: String(r.class_id), date: r.date.split('T')[0], status: r.status, reason: "" });
    setIsModalOpen(true);
  };

  const safeList = Array.isArray(list) ? list : [];

  // Aggregations mapping
  const statusCounts = safeList.reduce((acc, curr) => {
    acc[curr.status] = (acc[curr.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  // Date aggregations for Bar Chart
  const dateCounts = safeList.reduce((acc, curr) => {
    const d = new Date(curr.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    if (!acc[d]) acc[d] = { date: d, Present: 0, Absent: 0, Late: 0, Excused: 0 };
    acc[d][curr.status] = (acc[d][curr.status] || 0) + 1;
    return acc;
  }, {} as Record<string, any>);

  const barData = Object.values(dateCounts).slice(-15); 

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-200 p-3 rounded-lg shadow-xl">
          <p className="font-extrabold text-slate-800 uppercase tracking-widest text-xs mb-1">{payload[0].name}</p>
          <p className="text-sm font-bold items-center flex gap-2">
             <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: payload[0].payload.fill }}></span>
             {payload[0].value} Records
          </p>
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
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><CalendarCheck size={24} /></div>
            Attendance Records
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium ml-12">View your daily attendance and overall presence history.</p>
        </div>

        {role !== "Student" && (
          <div className="flex items-center gap-3 bg-slate-50 p-2 border border-border/80 rounded-xl shadow-sm">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-2">Filter UID</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 text-slate-400" size={16} />
              <input
                type="text"
                className="pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 bg-white border border-slate-200 rounded-lg text-sm font-bold w-28 md:w-36 transition"
                value={inputValue}
                placeholder="e.g. 1"
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && setStudentId(inputValue)}
              />
            </div>
            <button 
              onClick={() => setStudentId(inputValue)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-6 py-2 font-bold text-sm transition-all shadow hover:shadow-md"
            >
              Filter
            </button>
            {role === "Staff" && (
              <button 
                onClick={openAddModal}
                className="bg-slate-800 hover:bg-slate-900 text-white rounded-lg px-4 py-2 font-bold text-sm transition-all shadow hover:shadow-md flex items-center gap-2"
              >
                <Plus size={16} /> Add 
              </button>
            )}
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 flex flex-col gap-6">
          <Card className="rounded-2xl border border-slate-200 border-t-4 border-t-emerald-500 shadow-sm flex flex-col h-full bg-white">
            <h2 className="font-extrabold text-slate-800 mb-6 text-sm uppercase tracking-wider">Attendance Distribution</h2>
            <div className="h-64 w-full flex-grow relative">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      innerRadius={65}
                      outerRadius={85}
                      paddingAngle={8}
                      dataKey="value"
                      stroke="none"
                      cornerRadius={4}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={"cell-" + index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                  <span className="font-semibold text-sm">No attendance records found.</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-6">
          <Card className="rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full bg-white">
            <h2 className="font-extrabold text-slate-800 mb-6 text-sm uppercase tracking-wider">Attendance Timeline</h2>
            <div className="h-64 w-full flex-grow">
              {barData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b", fontWeight: 'bold' }} axisLine={false} tickLine={false} tickMargin={10} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b", fontWeight: 'bold' }} axisLine={false} tickLine={false} tickMargin={10} />
                    <Tooltip 
                      cursor={{ fill: 'rgba(2f, 4f, 7f, 0.05)' }} 
                      contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)", fontWeight: 'bold', fontSize: '12px' }} 
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 'bold' }} />
                    <Bar dataKey="Present" stackId="a" fill="#10B981" radius={[0, 0, 4, 4]} barSize={32} />
                    <Bar dataKey="Late" stackId="a" fill="#F59E0B" />
                    <Bar dataKey="Excused" stackId="a" fill="#6366F1" />
                    <Bar dataKey="Absent" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                  <span className="font-semibold text-sm">Waiting for attendance data...</span>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <h2 className="font-extrabold text-slate-800 p-6 border-b border-slate-100 bg-slate-50/50">Attendance Log</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left bg-slate-50 text-slate-400 font-extrabold uppercase tracking-widest text-[10px]">
                <th className="py-4 pl-6 pr-4">Record ID</th>
                <th className="py-4 pr-4">Student UID</th>
                <th className="py-4 pr-4">Log Date</th>
                <th className="py-4 pr-6 text-right">Status</th>
                {role === "Staff" && <th className="py-4 pr-6 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {safeList.map((r) => {
                const isPresent = r.status === 'Present';
                const isAbsent = r.status === 'Absent';
                const isLate = r.status === 'Late';
                
                return (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition-colors group cursor-default">
                    <td className="py-4 pl-6 pr-4 font-mono font-medium text-slate-400 group-hover:text-amber-500 transition-colors">#{r.id}</td>
                    <td className="py-4 pr-4 text-slate-700 font-bold">
                       <div className="flex items-center gap-3">
                         <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-slate-400">UID</div>
                         {r.student_id}
                       </div>
                    </td>
                    <td className="py-4 pr-4 text-slate-500 font-medium">
                       {new Date(r.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="py-4 pr-6 text-right">
                      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-extrabold text-[11px] uppercase tracking-wider shadow-sm transition-transform ${
                        isPresent ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        isAbsent ? 'bg-red-50 text-red-700 border-red-200' :
                        isLate ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {isPresent ? <CheckCircle size={14} /> : isAbsent ? <XCircle size={14} /> : <Clock size={14} />}
                        {r.status}
                      </div>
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
          {safeList.length === 0 && (
            <div className="py-16 text-center text-slate-500">
               <AlertCircle size={48} className="mx-auto text-slate-200 mb-4" />
               <p className="font-bold">No attendance logs found.</p>
            </div>
          )}
        </div>
      </div>
      
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalMode === "add" ? "Add Attendance" : "Modify Attendance"}>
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
            label="Class ID" 
            value={formData.class_id} 
            onChange={e => setFormData({...formData, class_id: e.target.value})} 
            placeholder="e.g. 1" 
            required 
            disabled={modalMode === "edit"}
            type="number"
          />
          <Input 
            label="Date" 
            value={formData.date} 
            onChange={e => setFormData({...formData, date: e.target.value})} 
            required 
            disabled={modalMode === "edit"}
            type="date"
          />
          <div className="w-full flex flex-col space-y-1.5">
            <label className="text-sm font-semibold text-text-primary">Status</label>
            <select 
              value={formData.status} 
              onChange={e => setFormData({...formData, status: e.target.value})} 
              className="input-field"
              required
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Late">Late</option>
              <option value="Excused">Excused</option>
            </select>
          </div>
          <Input 
            label="Reason for Modification" 
            value={formData.reason} 
            onChange={e => setFormData({...formData, reason: e.target.value})} 
            placeholder="e.g. Cleared medical absence" 
            required 
          />
          <button 
            type="submit" 
            disabled={isSaving}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-md transition-colors disabled:opacity-70 mt-4"
          >
            {isSaving ? "Saving..." : modalMode === "add" ? "Record Attendance" : "Save Changes"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
