"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Search, Loader2, ShieldCheck, Lock } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function LedgerExplorerPage() {
  const [history, setHistory] = useState<{ student_id: string; entries: Array<{ event_type: string; current_hash: string; timestamp: string; event_data: string; verification_token?: string }> } | null>(null);
  const [studentId, setStudentId] = useState("");
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState("Admin");

  const loadHistory = () => {
    setLoading(true);
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!t) { window.location.href = "/login"; return; }
    
    let targetId = studentId;
    let currentRole = "Admin";
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      currentRole = payload.role || "Admin";
      setRole(currentRole);
      if (currentRole === "Student") {
         targetId = String(payload.id || "1");
         setStudentId(targetId);
      }
    } catch(e) {}

    let endpoint = `/ledger/explorer`;
    if (currentRole === "Student") {
      endpoint = `/ledger/student-history/${targetId}`;
    } else if (targetId && targetId.trim() !== "") {
      endpoint = `/ledger/student-history/${targetId}`;
    }

    fetch(`${API_URL}${endpoint}`, { 
      headers: { Authorization: `Bearer ${t}`, 'Cache-Control': 'no-cache, no-store, must-revalidate', 'Pragma': 'no-cache' },
      cache: 'no-store'
    })
      .then((r) => r.json())
      .then((data) => {
        // Handle both explorer and student-history responses
        if (data.entries) {
          setHistory({ student_id: targetId || "GLOBAL", entries: data.entries });
        } else {
          setHistory(null);
        }
        setLoading(false);
      })
      .catch(() => {
        setHistory(null);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadHistory();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const normalizeEventData = (value: unknown): Record<string, unknown> | null => {
    if (!value) return null;
    if (typeof value === "object") return value as Record<string, unknown>;
    if (typeof value !== "string") return null;
    try {
      const parsed = JSON.parse(value);
      if (parsed && typeof parsed === "object") return parsed as Record<string, unknown>;
    } catch (_e) {
      return null;
    }
    return null;
  };

  return (
    <div className="space-y-6 animate-fade-in relative z-10 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-border shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
             <div className="p-2 bg-slate-900 text-green-400 rounded-lg"><ShieldCheck size={24} /></div>
             {role === "Student" ? "My Hash Ledger" : "Global Academic Hash Ledger"}
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium ml-12">
             {role === "Student" 
               ? "Your personal immutable, cryptographically verified trajectory explorer."
               : "Immutable, cryptographically verified record explorer mapping all trajectory events."}
          </p>
        </div>

        {role !== "Student" && (
          <div className="flex items-center gap-3 bg-slate-50 p-2 border border-border/80 rounded-xl shadow-sm">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-2">Filter UID</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 text-slate-400" size={16} />
              <input
                type="text"
                className="pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white border border-slate-200 rounded-lg text-sm font-bold w-28 md:w-36 transition"
                value={studentId}
                placeholder="e.g. 1"
                onChange={(e) => setStudentId(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadHistory()}
              />
            </div>
            <button 
              onClick={loadHistory} 
              disabled={loading}
              className="bg-slate-800 hover:bg-slate-900 text-white rounded-lg px-6 py-2 font-bold text-sm transition-all shadow hover:shadow-md disabled:opacity-70 flex items-center gap-2"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : "Verify"}
            </button>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 mt-8">
        <div className="lg:col-span-8 flex flex-col gap-6">
          <Card className="flex-1 bg-white relative overflow-hidden border-slate-200 min-h-[500px] shadow-sm flex flex-col p-6">
            <div className="absolute top-0 right-0 w-64 h-64 bg-slate-100 rounded-full blur-3xl opacity-60 z-0"></div>
            <div className="absolute bottom-4 right-6 text-6xl text-slate-50 font-black tracking-tighter mix-blend-multiply opacity-50 z-0 select-none">SHA-256</div>
            
            <div className="relative z-10 flex-1">
              <h2 className="font-extrabold text-slate-800 mb-8 text-sm uppercase tracking-wider flex items-center justify-between border-b border-slate-100 pb-4">
                Hash Chain Explorer
                {history?.entries && history.entries.length > 0 && (
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-3 py-1 rounded-full border border-slate-200 uppercase font-black tracking-widest">{history.entries.length} Blocks Mined</span>
                )}
              </h2>

              <div className="relative border-l-2 border-slate-100 ml-4 space-y-6 pb-4">
                {history?.entries && history.entries.length > 0 ? history.entries.map((e: any, i: number) => {
                  const isGrade = e.event_type.includes('Grade');
                  const isAtt = e.event_type.includes('Attendance');
                  const nodeColor = isGrade ? 'border-purple-500 bg-purple-500' : isAtt ? 'border-emerald-500 bg-emerald-500' : 'border-indigo-500 bg-indigo-500';

                  return (
                    <div key={i} className="relative pl-8 group">
                      <span className={`absolute -left-[9px] top-2 w-4 h-4 rounded-full border-[3px] border-white shadow-sm transition-all duration-300 group-hover:scale-125 ${nodeColor}`}></span>
                      <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow group-hover:border-slate-300">
                        <div className="flex justify-between items-start mb-3">
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                            {e.event_type}
                          </span>
                          <span className="text-xs font-bold text-slate-400">{new Date(e.timestamp).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
                        </div>
                        
                        <div className="font-mono text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg break-all border border-slate-100 select-all cursor-text flex flex-col sm:flex-row gap-2 sm:items-center mb-2 justify-between">
                          <div className="flex items-center gap-2">
                            <div className="shrink-0 text-[10px] text-slate-400 font-black uppercase tracking-widest">Hash</div>
                            <span className="text-slate-600 font-medium">{e.current_hash}</span>
                          </div>
                          <CopyButton text={e.current_hash} />
                        </div>
                        
                        {e.verification_token && (
                          <div className="font-mono text-xs text-slate-500 bg-emerald-50/30 p-2.5 rounded-lg break-all border border-emerald-100/50 select-all cursor-text flex flex-col sm:flex-row gap-2 sm:items-center mb-2 group-hover:border-emerald-200 transition-colors justify-between">
                            <div className="flex items-center gap-2">
                              <div className="shrink-0 text-[10px] text-emerald-600 font-black uppercase tracking-widest flex items-center gap-1">
                                <ShieldCheck size={12}/> Token
                              </div>
                              <span className="text-emerald-700 font-bold">{e.verification_token}</span>
                            </div>
                            <CopyButton text={e.verification_token} className="bg-emerald-100 hover:bg-emerald-200" />
                          </div>
                        )}
                        
                        {(() => {
                          if (!e.event_data) return null;
                          const parsed = normalizeEventData(e.event_data);
                          if (!parsed) return null;
                          try {
                            if (parsed.reason) {
                              return (
                                <div className="mt-2 bg-amber-50/80 p-4 rounded-xl border border-amber-200 shadow-sm animate-fade-in">
                                  <div className="text-[10px] text-amber-600 font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                                    <ShieldCheck size={14} className="text-amber-500" /> Administrative Modification Note
                                  </div>
                                  <div className="text-sm font-semibold text-amber-900 bg-amber-100/50 p-3 rounded-lg border border-amber-200/50">
                                    {parsed.reason}
                                    {parsed.changed_by && <span className="ml-2 text-xs opacity-70">(by {String(parsed.changed_by)})</span>}
                                  </div>
                                </div>
                              );
                            }
                          } catch(err) {}
                          return null;
                        })()}
                        
                        {e.event_data && (
                          <div className="mt-2 bg-indigo-50/50 p-4 rounded-xl border border-indigo-100/50">
                            <div className="text-xs text-indigo-500 font-extrabold uppercase tracking-widest mb-3 flex items-center gap-2 border-b border-indigo-100/50 pb-2">
                              <ShieldCheck size={14} className="text-indigo-500" /> Immutable Event Data Payload
                            </div>
                            <div className="font-mono text-xs md:text-sm text-indigo-900/90 leading-relaxed whitespace-pre-wrap">
                              {(() => {
                                const parsed = normalizeEventData(e.event_data);
                                if (!parsed) {
                                  return <div className="font-bold text-red-500 p-2 bg-red-50 rounded">Raw Data: {String(e.event_data)}</div>;
                                }
                                try {
                                  return Object.entries(parsed).map(([k, v]) => (
                                    <div key={k} className="flex flex-col sm:flex-row gap-1 sm:gap-4 mb-2 pb-1.5 border-b border-indigo-100/30 last:border-0 last:pb-0">
                                      <span className="opacity-70 uppercase tracking-widest sm:min-w-[150px]">{k.replace(/_/g, ' ')}:</span>
                                      <span className="font-black mix-blend-multiply">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                                    </div>
                                  ));
                                } catch(err) {
                                  return <div className="font-bold text-red-500 p-2 bg-red-50 rounded">Raw Data: {String(e.event_data)}</div>;
                                }
                              })()}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }) : (
                  <div className="pl-6 pt-2">
                    <p className="text-slate-500 font-bold flex gap-3 items-center bg-slate-50 p-4 border border-slate-100 rounded-xl">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block animate-pulse"></span>
                      Empty ledger block. No verified academic signatures isolated for UID #{studentId}.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <Card className="from-slate-800 to-slate-900 bg-gradient-to-br text-white border border-slate-700 shadow-xl relative overflow-hidden p-6 flex flex-col h-full">
             <div className="absolute inset-0 z-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#475569 1px, transparent 1px), linear-gradient(90deg, #475569 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            
            <div className="relative z-10 flex flex-col h-full">
              <h2 className="font-black text-xs uppercase tracking-widest mb-2 flex items-center gap-3">
                <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_typeof(green)]"></span>
                Node Connected
              </h2>
              <p className="text-slate-400 text-xs font-medium leading-relaxed mb-6 border-b border-slate-700 pb-6">
                Connected to secure academic ledger network. Ledger utilizes chained SHA-256 signatures ensuring all stored trajectory events cannot be fundamentally altered.
              </p>

              <div className="bg-slate-950/60 rounded-xl p-5 border border-slate-700/80 font-mono text-xs space-y-4 shadow-inner mt-auto">
                <div className="flex justify-between border-b border-slate-700/50 pb-3">
                  <span className="text-slate-500 uppercase font-black tracking-widest text-[9px]">Encryption</span>
                  <span className="text-emerald-400 font-bold">SHA-256</span>
                </div>
                <div className="flex justify-between border-b border-slate-700/50 pb-3">
                  <span className="text-slate-500 uppercase font-black tracking-widest text-[9px]">Status</span>
                  <span className="text-green-400 font-bold flex items-center gap-1.5"><Lock size={12}/> Verifying</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-slate-500 uppercase font-black tracking-widest text-[9px]">Current Tgt</span>
                  <span className="text-slate-300 font-bold truncate pl-4">UID #{studentId}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
