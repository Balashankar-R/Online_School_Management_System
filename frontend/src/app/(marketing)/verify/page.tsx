"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { User, ShieldCheck, Mail, Phone, GraduationCap, Clock } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function VerificationPortalPage() {
  const [token, setToken] = useState("");
  const [result, setResult] = useState<any>(null);
  const [profileResult, setProfileResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    setProfileResult(null);

    // Try Student Profile Hash first (public backend route)
    try {
      const pResp = await fetch(`${API_URL}/auth/profile-hash/${token}`);
      if (pResp.ok) {
        const data = await pResp.json();
        setProfileResult(data);
        setLoading(false);
        return;
      }
    } catch (err: any) {}

    // Fallback to specific Ledger Token (via backend proxy)
    // Using backend avoids browser-side network/CORS/env mismatches with ledger-service.
    try {
      const resp = await fetch(`${API_URL}/ledger/verify/${token}`);
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.message || "Failed to verify token or profile hash.");
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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
    <div className="min-h-screen bg-background-light py-20 px-4 flex justify-center items-start animate-fade-in animate-slide-up">
      <div className="max-w-3xl w-full">
        <div className="text-center mb-10">
          <h1 className="text-h2 font-bold text-text-primary">Academic Ledger Verification</h1>
          <p className="text-text-secondary mt-2">Verify single immutable records or complete Student Portfolio Profiles.</p>
        </div>
        
        <Card className="glass-panel">
          <form onSubmit={handleVerify} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-2">Verification Token or Profile Hash</label>
              <input
                className="input-field w-full text-center tracking-widest font-mono text-sm"
                placeholder="e.g. 8f4e2...a9b"
                value={token}
                onChange={e => setToken(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary w-full shadow-lg" disabled={loading}>
              {loading ? "Decrypting Information..." : "Verify Transcript"}
            </button>
          </form>
        </Card>

        {error && (
          <div className="mt-8 bg-red-50 text-red-700 p-6 rounded-lg text-center font-medium shadow-sm border border-red-200">
            {error}
          </div>
        )}

        {/* PROFILE PORTFOLIO VIEW */}
        {profileResult && (
          <div className="mt-8 animate-slide-up">
            <Card className="border-t-4 border-t-indigo-500 shadow-xl relative overflow-hidden bg-white">
              <div className="absolute top-0 right-0 bg-indigo-500 text-white px-4 py-1 font-bold text-sm tracking-widest rounded-bl-lg">
                VERIFIED STUDENT PORTFOLIO
              </div>
              
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6 pt-6">
                <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center border-2 border-indigo-200 text-indigo-700 font-extrabold text-3xl shrink-0">
                  {profileResult.student.first_name[0]}{profileResult.student.last_name[0]}
                </div>
                <div className="text-center md:text-left">
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                    {profileResult.student.first_name} {profileResult.student.last_name}
                  </h2>
                  <p className="text-sm font-bold text-indigo-500 uppercase tracking-widest flex items-center justify-center md:justify-start gap-2 mt-1">
                    <ShieldCheck size={16} /> Immutable Core Identity
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 mt-8">
                <div className="bg-slate-50 p-4 rounded-xl border border-border/60 text-center">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Attendance</span>
                  <div className="text-2xl font-black text-slate-800 tracking-tight">{profileResult.stats.attendanceRate}%</div>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-border/60 text-center">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Average Grade</span>
                  <div className="text-2xl font-black text-slate-800 tracking-tight">{profileResult.stats.avgGrade}%</div>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-border/60 text-center">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Enrollment Status</span>
                  <div className="text-lg font-black text-emerald-600 tracking-tight mt-1">{profileResult.student.status}</div>
                </div>
              </div>

              {profileResult.recentGrades && profileResult.recentGrades.length > 0 && (
                <div className="mt-8 border border-border rounded-xl rounded-b-none overflow-hidden">
                  <div className="bg-slate-50 p-3 border-b border-border/60 text-xs font-extrabold uppercase tracking-widest text-slate-500 flex justify-between items-center">
                    <span>Recent Academic Hashes</span>
                  </div>
                  <div className="divide-y divide-border">
                    {profileResult.recentGrades.map((g: any) => (
                      <div key={g.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm hover:bg-slate-50/50">
                         <div className="flex gap-4">
                           <span className="font-bold text-slate-700">Test {g.assignment_id}</span>
                           <span className="font-bold text-indigo-600">{Number(g.marks_obtained).toFixed(2)}%</span>
                         </div>
                         <span className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded font-medium border border-border">{g.reason || "Verified entry"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* SINGLE RECORD VIEW */}
        {result && (
          <div className="mt-8 animate-slide-up">
            <Card className="border-t-4 border-t-emerald-500 shadow-xl relative overflow-hidden bg-white">
              <div className="absolute top-0 right-0 bg-emerald-500 text-white px-4 py-1 font-bold text-sm tracking-widest rounded-bl-lg">
                {result.verified ? "VERIFIED EVENT" : "VERIFICATION FAILED"}
              </div>
              <h2 className="text-xl font-bold mb-4 text-text-primary pt-4">Cryptographic Record</h2>
              {result.verified ? (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-border">
                    <div className="flex flex-col gap-1">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Network Hash Fragment</p>
                      <div className="font-mono text-xs break-all flex gap-2 items-center bg-white p-2 border border-border rounded shadow-sm text-slate-600">
                        {result.current_hash}
                        <CopyButton text={result.current_hash} />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Confirmation Timestamp</p>
                      <div className="bg-white p-2 border border-border rounded font-semibold text-sm shadow-sm text-slate-700 flex items-center h-full">
                        {new Date(result.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="border border-indigo-100 p-5 rounded-xl bg-indigo-50/30">
                    <p className="text-xs text-indigo-500 font-extrabold uppercase tracking-widest mb-3 flex items-center gap-2">
                      <ShieldCheck size={14} className="text-indigo-400" /> Decrypted Immutable Payload
                    </p>
                    <div className="bg-indigo-950 text-indigo-300 p-4 rounded-lg text-xs overflow-auto font-mono shadow-inner border border-indigo-900 leading-relaxed whitespace-pre-wrap">
                       {(() => {
                          const parsed = normalizeEventData(result.event_data);
                          if (!parsed) return String(result.event_data);
                          try {
                            return Object.entries(parsed).map(([k, v]) => (
                              <div key={k} className="flex gap-4">
                                <span className="text-indigo-500 w-32">{k}:</span>
                                <span className="text-green-300">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                              </div>
                            ));
                          } catch {
                            return String(result.event_data);
                          }
                       })()}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-red-500 bg-red-50 p-4 border border-red-100 rounded-xl mt-4 font-semibold text-sm">The provided token could not be cryptographically mapped in the core network.</p>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
