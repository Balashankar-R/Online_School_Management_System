"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from "recharts";
import { LineChart as LineIcon, Info, HeartPulse, AlertCircle, Search } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function LearningStabilityContent() {
  const searchParams = useSearchParams();
  const [studentId, setStudentId] = useState(searchParams.get("student_id") || "1");
  const [inputValue, setInputValue] = useState(studentId);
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
               setStudentId(String(json[0].id));
               setInputValue(String(json[0].id));
             }
           });
      }
    } catch(e) {}

    fetch(`${API_URL}/grades?student_id=${studentId}`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then((json) => {
         const arr = Array.isArray(json) ? json : [];
         arr.sort((a,b) => new Date(a.date || a.id).getTime() - new Date(b.date || b.id).getTime());
         // Map to trend
         const mapped = arr.map((x, idx) => ({ t: idx + 1, score: Number(x.marks_obtained) / 100 }));
         
         let anom = 0;
         for(let i=1; i<mapped.length; i++) {
           if(mapped[i-1].score > 0.7 && mapped[i].score < 0.6) anom++;
         }
         
         setData({ performance_trend: mapped, anomalies_detected: anom });
      })
      .catch(() => setData({ performance_trend: [], anomalies_detected: 0 }));
  }, [studentId]);
  
  const trends = data?.performance_trend || [];
  
  // Clean Data
  const chartData = trends.map((day: any) => ({
    time: `Node ${day.t}`,
    score: Number((day.score * 100).toFixed(1)), // Scale up for UI
  }));

  const globalAvg = 75; 

  const CustomLineTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
       const score = payload[0].value;
       const isDrop = score < globalAvg;
       const colorClass = isDrop ? "text-amber-500" : "text-emerald-500";
       
       return (
         <div className="bg-slate-900 border border-slate-700 p-4 rounded-xl shadow-2xl text-white">
           <p className="font-extrabold text-xs uppercase tracking-widest text-slate-400 mb-2 border-b border-slate-700 pb-2 flex justify-between items-center w-40">
              {label} <HeartPulse size={12} className={colorClass} />
           </p>
           <p className="text-2xl font-black">
             {score} <span className="text-sm font-bold text-slate-500">Stability Core</span>
           </p>
           {isDrop && <p className="text-[10px] text-amber-500 font-bold uppercase mt-2 border-t border-slate-800 pt-1">Attention Required Below Threshold</p>}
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
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><LineIcon size={24} /></div>
            Learning Stability Monitor
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium ml-12">Heartbeat sensor to detect anomalous dips in student academic performance.</p>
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
              Analyze
            </button>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 flex flex-col">
          <Card className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col flex-1 p-0 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <h2 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider">Performance Monitor EKG</h2>
               <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
                  <div className="flex items-center gap-1"><div className="w-3 h-3 bg-emerald-400 rounded-full"></div> Core Metric</div>
                  <div className="flex items-center gap-1"><div className="w-3 h-0.5 bg-slate-400"></div> System Average Threshold</div>
               </div>
            </div>
            
            <div className="h-96 w-full p-4">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#64748b", fontWeight: 700 }} tickLine={false} axisLine={false} dy={10} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748b", fontWeight: 700 }} tickLine={false} axisLine={false} dx={-10} />
                    <Tooltip cursor={{ stroke: '#94a3b8', strokeWidth: 1, strokeDasharray: '4 4' }} content={<CustomLineTooltip />} />
                    
                    <ReferenceLine y={globalAvg} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth={2} label={{ position: 'top', value: 'System Average (75%)', fill: '#94a3b8', fontSize: 11, fontWeight: 'bold' }} />
                    <ReferenceLine y={50} stroke="#f43f5e" strokeDasharray="3 3" strokeWidth={2} label={{ position: 'bottom', value: 'Critical Zone (50%)', fill: '#f43f5e', fontSize: 11, fontWeight: 'bold' }} />
                    
                    <Line 
                       type="monotone" 
                       dataKey="score" 
                       stroke="#10B981" 
                       strokeWidth={4} 
                       dot={{ r: 5, fill: "#fff", stroke: "#10B981", strokeWidth: 3 }} 
                       activeDot={{ r: 9, fill: "#10B981", stroke: "#10B981", strokeWidth: 0, className: "animate-pulse" }}
                       animationEasing="ease-in-out"
                       animationDuration={2000}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-xl">
                   <HeartPulse size={48} className="mb-4 text-slate-300 opacity-50" />
                   <p className="font-extrabold text-sm uppercase tracking-widest text-slate-500">EKG Sensor Offline</p>
                   <p className="text-xs font-medium mt-1">Awaiting data aggregation sequences for UI.</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <Card className="bg-white rounded-2xl border border-slate-200 shadow-sm flex-1 flex flex-col p-6 items-center text-center justify-center relative overflow-hidden group">
             {data?.anomalies_detected !== undefined ? (
               <div className="relative z-10 w-full">
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-6 flex justify-center items-center gap-2">
                     <Info size={14} className="text-emerald-500" /> State Analysis
                  </h3>
                  
                  {data.anomalies_detected > 0 ? (
                    <div className="bg-rose-50 border border-rose-200 p-6 rounded-2xl flex flex-col gap-2 items-center w-full">
                       <AlertCircle size={36} className="text-rose-500 mb-2" />
                       <span className="text-6xl font-black tracking-tighter text-rose-600">{data.anomalies_detected}</span>
                       <span className="text-xs font-bold text-rose-500 uppercase tracking-widest">Anomalous Drops Detected</span>
                       <p className="text-xs font-medium text-rose-800/80 mt-4 leading-relaxed">System identified sudden metric depletion suggesting required academic intervention.</p>
                    </div>
                  ) : (
                    <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl flex flex-col gap-2 items-center w-full shadow-inner relative overflow-hidden group-hover:-translate-y-1 transition-transform">
                       <HeartPulse size={36} className="text-emerald-500 mb-2 group-hover:scale-110 transition-transform duration-500" />
                       <span className="text-6xl font-black tracking-tighter text-emerald-600">0</span>
                       <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Anomalies Detected</span>
                       <p className="text-xs font-medium text-emerald-800/80 mt-4 leading-relaxed">Student stability metrics are fully nominal. Trajectory displays solid core cohesion.</p>
                       
                       <div className="absolute -inset-10 bg-gradient-to-tr from-emerald-100/0 via-white/40 to-emerald-100/0 opacity-0 group-hover:opacity-100 group-hover:translate-x-full duration-1000 transition-all pointer-events-none"></div>
                    </div>
                  )}
               </div>
             ) : (
               <div className="text-sm font-bold text-slate-400 animate-pulse">Scanning telemetry...</div>
             )}
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function LearningStabilityPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-emerald-600 animate-pulse font-black text-2xl tracking-tighter">Initializing Telemetry...</div>}>
      <LearningStabilityContent />
    </Suspense>
  );
}
