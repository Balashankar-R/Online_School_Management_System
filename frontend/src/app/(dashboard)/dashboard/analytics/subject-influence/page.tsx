"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";
import { Network, HelpCircle, Info, Search } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function SubjectInfluenceContent() {
  const searchParams = useSearchParams();
  const [studentId, setStudentId] = useState(searchParams.get("student_id") || "");
  const [inputValue, setInputValue] = useState(searchParams.get("student_id") || "");
  const [data, setData] = useState<any>(null);
  const [role, setRole] = useState("Admin");

  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!t) { window.location.href = "/login"; return; }
    
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      setRole(payload.role || "Admin");
      if (payload.role === "Student") {
         fetch(`${API_URL}/students`, { headers: { Authorization: `Bearer ${t}` } })
           .then(r => r.json())
           .then(json => {
             if (json && json.length > 0) {
               const sId = String(json[0].id);
               if (!searchParams.get("student_id")) {
                 setStudentId(sId);
                 setInputValue(sId);
               }
             }
           });
      }
    } catch(e) {}
  }, [searchParams]);

  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!t) return;
    
    const url = studentId 
       ? `${API_URL}/analytics/subject-dependency?student_id=${studentId}`
       : `${API_URL}/analytics/subject-dependency`;

    fetch(url, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then((json) => setData(json))
      .catch(() => setData(null));
  }, [studentId]);

  const graph = data?.subject_influence_graph || [];

  const chartData = graph.map((e: any) => ({
    name: e.subject_a_name.substring(0, 3) + "->" + e.subject_b_name.substring(0, 3),
    fullName: `${e.subject_a_name} ➡ ${e.subject_b_name}`,
    correlation: Number(((e.correlation_strength || 0) * 100).toFixed(1)),
    fill: (e.dependency_weight || 0) > 0.75 ? '#10B981' : (e.dependency_weight || 0) > 0.5 ? '#3B82F6' : '#EF4444'
  }));

  const CustomChartTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const p = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-700 p-4 rounded-xl shadow-2xl text-white">
          <p className="font-extrabold text-xs uppercase tracking-widest text-slate-400 mb-2 border-b border-slate-700 pb-2">Influence Vector</p>
          <p className="font-bold text-sm mb-3">
            {p.fullName}
          </p>
          <div className="flex items-center gap-3">
             <div className="w-3 h-3 rounded-full" style={{backgroundColor: p.fill}}></div>
             <p className="text-xs font-bold text-slate-300">
               Correlation Factor: <span className="text-white text-base">{p.correlation}%</span>
             </p>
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
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Network size={24} /></div>
            {role === "Student" ? "Subject Influence Map" : "Subject Influence Network Map"}
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium ml-12">{studentId ? `Individual cross-test correlation mapping for UID #${studentId}.` : "Global cross-test correlation mapping and dependency weights."}</p>
        </div>
        {role !== "Student" && (
          <div className="flex items-center gap-3 bg-slate-50 p-2 border border-border/80 rounded-xl shadow-sm">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-2">Filter UID</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 text-slate-400" size={16} />
              <input
                type="text"
                className="pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white border border-slate-200 rounded-lg text-sm font-bold w-28 md:w-36 transition"
                value={inputValue}
                placeholder="e.g. 1"
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && setStudentId(inputValue)}
              />
            </div>
            <button 
              onClick={() => setStudentId(inputValue)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-6 py-2 font-bold text-sm transition-all shadow hover:shadow-md"
            >
              Analyze
            </button>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <Card className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col p-0">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider">Correlation Strength Network</h2>
            </div>
            <div className="h-96 w-full p-4 bg-slate-50 border-b border-slate-100">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{fontSize: 12, fill: '#64748b'}} tickMargin={10} />
                    <YAxis label={{ value: 'Correlation (%)', angle: -90, position: 'insideLeft', fill: '#64748b' }} tick={{fill: '#64748b'}} />
                    <Tooltip cursor={{ fill: 'transparent' }} content={<CustomChartTooltip />} />
                    <Bar dataKey="correlation" radius={[6, 6, 0, 0]} animationDuration={1000}>
                      {chartData.map((entry: any, index: number) => (
                        <Cell key={"cell-" + index} fill={entry.fill} className="transition-transform hover:opacity-80" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold">Waiting for computational topology...</div>
              )}
            </div>
            <div className="p-6 bg-white grid grid-cols-3 gap-4 text-center">
               <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-600">
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div> High Positive
               </div>
               <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-600">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div> Weak Positive
               </div>
               <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-600">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div> Negative Bias
               </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <Card className="bg-white rounded-2xl border border-slate-200 shadow-sm h-full flex flex-col p-0 overflow-hidden">
             <div className="p-6 border-b border-slate-100 bg-slate-50">
                <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider flex items-center gap-2">
                   <Info size={16} className="text-indigo-500" /> Interaction Matrices
                </h3>
             </div>
             
             <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
               {graph.length > 0 ? (
                 graph.map((e: any, i: number) => {
                   const c = e.correlation_strength || 0;
                   const dw = e.dependency_weight || 0;
                   const colorClass = dw > 0.75 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 
                                      dw > 0.5 ? 'bg-blue-50 border-blue-200 text-blue-800' : 
                                      'bg-red-50 border-red-200 text-red-800';
                                      
                   return (
                     <div key={i} className={`p-4 rounded-xl border flex flex-col gap-3 shadow-sm ${colorClass}`}>
                       <div className="flex justify-between items-center bg-white/60 p-2 rounded-lg">
                          <span className="font-bold text-xs truncate max-w-[40%]">{e.subject_a_name}</span>
                          <span className="text-lg mx-2 opacity-50">➡</span>
                          <span className="font-bold text-xs truncate max-w-[40%] text-right">{e.subject_b_name}</span>
                       </div>
                       
                       <div className="flex justify-between items-center px-1">
                         <span className="text-[10px] uppercase font-black tracking-widest opacity-60">Factor</span>
                         <span className="font-black text-sm">{(c * 100).toFixed(1)}%</span>
                       </div>
                     </div>
                   );
                 })
               ) : (
                  <div className="text-center text-slate-400 font-bold py-12">No nodes correlated.</div>
               )}
             </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function SubjectInfluencePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-indigo-600 animate-pulse font-black text-2xl tracking-tighter">Initializing Telemetry...</div>}>
      <SubjectInfluenceContent />
    </Suspense>
  );
}
