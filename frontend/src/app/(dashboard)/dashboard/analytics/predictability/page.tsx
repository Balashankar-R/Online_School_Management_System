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
import { Activity, ShieldAlert, CheckCircle, BrainCircuit, Search, AlertCircle } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

type PCIData = {
  pci_score?: number;
  volatility_class?: string;
  risk_flags?: string[];
};

function PredictabilityContent() {
  const searchParams = useSearchParams();
  const [studentId, setStudentId] = useState(searchParams.get("student_id") || "1");
  const [inputValue, setInputValue] = useState(studentId);
  const [data, setData] = useState<PCIData | null>(null);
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

    fetch(`${API_URL}/analytics/pci/${studentId}`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then((json) => setData(json))
      .catch(() => setData(null));
  }, [studentId]);

  const pciRank = data?.pci_score ? (100 - data.pci_score * 100).toFixed(1) : 0;
  
  const chartData = [
    { name: "Academic Stability Index", value: data?.pci_score ? Number((data.pci_score * 100).toFixed(1)) : 0, fill: "#10B981" },
    { name: "Volatility Core (PCI)", value: Number(pciRank), fill: "#EF4444" }
  ];

  const getVolatilityColor = (vClass: string) => {
    if (vClass?.includes('High')) return 'text-red-700 bg-red-50 border-red-200';
    if (vClass?.includes('Moderate')) return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-emerald-700 bg-emerald-50 border-emerald-200';
  };

  const getVolatilityBadge = (vClass: string | undefined) => {
    if (!vClass) return <span className="text-slate-500">Processing...</span>;
    if (vClass.includes('High')) return <ShieldAlert size={20} className="text-red-600" />;
    if (vClass.includes('Moderate')) return <BrainCircuit size={20} className="text-amber-600" />;
    return <CheckCircle size={20} className="text-emerald-600" />;
  };

  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-700 p-4 rounded-xl shadow-2xl text-white">
          <p className="font-extrabold text-sm border-b border-slate-700 pb-2 mb-2 text-indigo-400">{payload[0].payload.name}</p>
          <p className="text-2xl font-black">
            {payload[0].value}<span className="text-sm text-slate-400 font-bold ml-1">% allocation</span>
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
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><Activity size={24} /></div>
            Predictability Curve (PCI)
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium ml-12">Real-time assessment of trajectory volatility and behavioral risks for UID #{studentId}.</p>
        </div>

        {role !== "Student" && (
          <div className="flex items-center gap-3 bg-slate-50 p-2 border border-border/80 rounded-xl shadow-sm">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-2">Filter UID</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 text-slate-400" size={16} />
              <input
                type="text"
                className="pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500/20 bg-white border border-slate-200 rounded-lg text-sm font-bold w-28 md:w-36 transition"
                value={inputValue}
                placeholder="e.g. 1"
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && setStudentId(inputValue)}
              />
            </div>
            <button 
              onClick={() => setStudentId(inputValue)}
              className="bg-rose-600 hover:bg-rose-700 text-white rounded-lg px-6 py-2 font-bold text-sm transition-all shadow hover:shadow-md"
            >
              Analyze
            </button>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 flex flex-col gap-6">
          <Card className="bg-white rounded-2xl border border-slate-200 shadow-sm flex-1 pt-6 px-1 lg:px-6">
            <h2 className="px-6 pb-4 font-extrabold text-slate-800 text-sm uppercase tracking-wider">Volatility vs Stability Index</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: "#64748b", fontWeight: 'bold' }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" tick={{ fill: "#334155", fontWeight: 800, fontSize: 11 }} axisLine={false} tickLine={false} width={130} />
                  <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(2f, 4f, 7f, 0.05)' }} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={40}>
                    {chartData.map((entry, index) => (
                      <Cell key={"cell-" + index} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <Card className="bg-white rounded-2xl border border-slate-200 shadow-sm text-center relative overflow-hidden h-full flex flex-col p-0">
            <div className="bg-slate-50 p-6 border-b border-slate-100 flex-grow flex flex-col items-center justify-center">
              <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Calculated PCI</h3>
              
              <div className="my-4 relative z-10 flex items-baseline gap-1 justify-center">
                <span className="text-6xl font-black tracking-tighter text-slate-800">{pciRank}</span>
                <span className="text-2xl text-slate-400 font-bold">%</span>
              </div>

              <p className="text-xs font-semibold text-slate-500 w-3/4 mx-auto leading-relaxed mt-2">
                Higher index indicates an erratic academic trajectory making outcomes less predictable.
              </p>
            </div>

            <div className="p-6 bg-white flex flex-col items-center justify-center">
              {data?.volatility_class ? (
                <div className={"flex items-center gap-3 px-6 py-3 rounded-xl border-2 uppercase font-black tracking-widest text-xs shadow-sm " + getVolatilityColor(data.volatility_class)}>
                  {getVolatilityBadge(data.volatility_class)}
                  {data.volatility_class}
                </div>
              ) : (
                <div className="text-sm font-bold text-slate-400 animate-pulse">Calculating Volatility Class...</div>
              )}
            </div>
          </Card>
        </div>
      </div>

      <Card className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden">
        <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider mb-6 flex items-center gap-3">
           <ShieldAlert size={18} className="text-rose-500" /> Detected Risk Flags
        </h3>
        {data?.risk_flags && data.risk_flags.length > 0 ? (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.risk_flags.map((flag, idx) => (
              <li key={idx} className="flex items-start gap-3 p-4 bg-rose-50/50 border border-rose-100 rounded-xl">
                <AlertCircle className="text-rose-500 mt-0.5" size={16} />
                <span className="text-rose-900 font-bold text-sm tracking-wide leading-snug">{flag}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-xl w-full">
            <CheckCircle className="text-emerald-500" size={20} />
            <span className="text-emerald-800 font-bold text-sm">No significant volatility risk flags detected.</span>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function PredictabilityPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-rose-600 animate-pulse font-black text-2xl tracking-tighter">Initializing Telemetry...</div>}>
      <PredictabilityContent />
    </Suspense>
  );
}
