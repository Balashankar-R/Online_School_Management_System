"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Legend
} from "recharts";
import { LineChart as ChartIcon, AlertCircle, Search } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function TrajectoryContent() {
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
    if (!studentId || !t) { setData(null); return; }

    fetch(`${API_URL}/analytics/trajectory/${studentId}`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then((json) => setData(json))
      .catch(() => setData(null));
  }, [studentId]);

  const metrics = data?.trajectory_metrics;

  const chartData = metrics ? [
    { subject: 'Forward Momentum', vector: Number((metrics.momentum * 100).toFixed(1)), max: 100 },
    { subject: 'Academic Stability', vector: Number((metrics.stability * 100).toFixed(1)), max: 100 },
    { subject: 'Bounce Resilience', vector: Number((metrics.recovery_score * 100).toFixed(1)), max: 100 },
    { subject: 'Ceiling Capacity', vector: Number((metrics.ceiling_behavior * 100).toFixed(1)), max: 100 },
  ] : [];

  const CustomRadarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-700 p-4 rounded-xl shadow-2xl text-white">
          <p className="font-extrabold text-sm border-b border-slate-700 pb-2 mb-2 text-indigo-400">{payload[0].payload.subject}</p>
          <p className="text-2xl font-black">
            {payload[0].value}<span className="text-sm text-slate-400 font-bold ml-1">% force</span>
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
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><ChartIcon size={24} /></div>
            Student Trajectories
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium ml-12">Tracking academic momentum and resilience{studentId ? ` for UID #${studentId}` : " - Select a student to analyze"}.</p>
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
          <Card className="bg-white rounded-2xl border border-slate-200 shadow-sm h-full flex flex-col pt-6 pb-2">
            <h2 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider px-6">Kinetic Vector Mapping</h2>
            <div className="w-full flex-grow min-h-[400px]">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
                    <PolarGrid stroke="#e2e8f0" strokeDasharray="4 4" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: "#475569", fontSize: 13, fontWeight: 'bold' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 'bold' }} axisLine={false} />
                    <Tooltip content={<CustomRadarTooltip />} />
                    <Radar
                      name="Metric Vector"
                      dataKey="vector"
                      stroke="#4f46e5"
                      strokeWidth={3}
                      fill="url(#colorUv)"
                      fillOpacity={0.6}
                      activeDot={{ r: 8, fill: '#4f46e5', stroke: '#fff', strokeWidth: 2 }}
                    />
                    <defs>
                      <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#818cf8" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.4}/>
                      </linearGradient>
                    </defs>
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <AlertCircle size={40} className="mb-4 text-slate-300" />
                  <span className="font-bold text-sm">No evaluation metrics found.</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <Card className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden h-full">
            <h2 className="font-extrabold text-indigo-50 border-b border-indigo-700 bg-indigo-600 p-6 text-sm uppercase tracking-wider">Key Metrics</h2>
            {metrics ? (
              <div className="p-6 space-y-6">
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                  <p className="text-[11px] uppercase text-slate-500 font-extrabold tracking-widest mb-1">Momentum Vector</p>
                  <p className="text-3xl font-black text-indigo-600">{Number(metrics.momentum).toFixed(4)}</p>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full mt-3 overflow-hidden"><div className="h-full bg-indigo-500" style={{width: `${Math.min(100, metrics.momentum*100)}%`}}></div></div>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                  <p className="text-[11px] uppercase text-slate-500 font-extrabold tracking-widest mb-1">Stability Factor</p>
                  <p className="text-3xl font-black text-emerald-600">{Number(metrics.stability).toFixed(4)}</p>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full mt-3 overflow-hidden"><div className="h-full bg-emerald-500" style={{width: `${Math.min(100, metrics.stability*100)}%`}}></div></div>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl grid grid-cols-2 gap-4">
                  <div>
                     <p className="text-[10px] uppercase text-slate-500 font-extrabold tracking-widest mb-1">Recovery</p>
                     <p className="text-xl font-black text-amber-500">{Number(metrics.recovery_score).toFixed(3)}</p>
                  </div>
                  <div>
                     <p className="text-[10px] uppercase text-slate-500 font-extrabold tracking-widest mb-1">Ceiling</p>
                     <p className="text-xl font-black text-rose-500">{Number(metrics.ceiling_behavior).toFixed(3)}</p>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center px-2">
                  <span className="text-[10px] font-black tracking-widest uppercase text-slate-400">Recorded Data Points</span>
                  <span className="text-sm font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-full">{data.data_points ?? 0}</span>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 font-medium">Waiting for trajectory metrics...</div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function TrajectoryPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-indigo-600 animate-pulse font-black text-2xl tracking-tighter">Initializing Telemetry...</div>}>
      <TrajectoryContent />
    </Suspense>
  );
}
