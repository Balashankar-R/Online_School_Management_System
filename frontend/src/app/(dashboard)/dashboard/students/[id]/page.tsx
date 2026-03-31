"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { 
  ArrowLeft, Mail, MapPin, Phone, GraduationCap, 
  Settings, Award, Clock, FileKey, ShieldCheck, Activity, Edit2 
} from "lucide-react";
import Link from "next/link";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { CopyButton } from "@/components/ui/CopyButton";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function StudentProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const [student, setStudent] = useState<any>(null);
  const [profileHash, setProfileHash] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState("Admin");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ first_name: "", last_name: "", status: "", reason: "" });
  const [isSaving, setIsSaving] = useState(false);

  const fetchStudent = () => {
    const t = localStorage.getItem("token");
    if (!t) return;
    Promise.all([
      fetch(`${API_URL}/students/${id}`, { headers: { Authorization: `Bearer ${t}` } }).then((r) => r.json()),
      fetch(`${API_URL}/students/${id}/profile-hash`, { headers: { Authorization: `Bearer ${t}` } }).then((r) => r.json()).catch(() => ({ hash: "" }))
    ])
      .then(([data, hashData]) => {
        setStudent(data);
        setProfileHash(hashData.hash || "");
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!t) { window.location.href = "/login"; return; }
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      setRole(payload.role || "Admin");
    } catch(e) {}
    
    fetchStudent();
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const t = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_URL}/students/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error("Failed to save student profile");
      setIsModalOpen(false);
      fetchStudent();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const openEditModal = () => {
    setFormData({ first_name: student.first_name, last_name: student.last_name, status: student.status, reason: "" });
    setIsModalOpen(true);
  };

  if (loading) return <div className="p-12 text-center text-primary animate-pulse font-medium">Loading Record...</div>;

  if (!student) return (
    <div className="text-center py-20 bg-white border border-border/60 rounded-2xl shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 tracking-tight mb-2">Student Not Found</h3>
      <p className="text-text-muted mb-6">Could not locate student with ID {id}.</p>
      <button onClick={() => router.push('/dashboard/students')} className="bg-primary text-white rounded-lg px-6 py-2">Go Back</button>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in relative max-w-7xl mx-auto">
      <button 
        onClick={() => router.push('/dashboard/students')} 
        className="flex items-center gap-2 text-sm font-semibold text-text-muted hover:text-primary transition-colors py-2"
      >
        <ArrowLeft size={16} /> Back to Directory
      </button>

      <div className="grid lg:grid-cols-12 gap-6 items-start mt-2">
        {/* LEFT PROFILE STACK */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <Card className="text-center relative p-8 bg-white overflow-hidden shadow-md border-border/60 rounded-2xl">
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-indigo-500 to-purple-600 z-0"></div>
            {role === "Staff" && (
              <button onClick={openEditModal} className="absolute top-4 right-4 z-20 bg-white/20 hover:bg-white/40 p-2 rounded-lg text-white backdrop-blur-sm transition">
                <Edit2 size={16} />
              </button>
            )}
            
            <div className="relative z-10 flex flex-col items-center mt-6">
              <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center shadow-lg border-4 border-white text-4xl font-black text-primary uppercase">
                {student.first_name[0]}{student.last_name[0]}
              </div>
              <h2 className="text-2xl font-black text-slate-800 mt-4 tracking-tight">
                {student.first_name} {student.last_name}
              </h2>
              <p className="text-sm font-bold tracking-widest uppercase text-slate-400 mt-1 mb-6 flex items-center justify-center gap-2">
                <GraduationCap size={16} /> Student ID: {student.id}
              </p>

              <div className="w-full inline-flex divide-x divide-border border border-border rounded-xl shadow-sm overflow-hidden bg-slate-50 mb-6 font-medium text-sm">
                <div className="flex-1 py-3 text-center flex flex-col">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-bold mb-1">Status</span>
                  <span className={`text-sm font-black ${student.status === 'Active' ? 'text-green-600' : 'text-slate-700'}`}>
                    {student.status || 'Active'}
                  </span>
                </div>
                <div className="flex-1 py-3 text-center flex flex-col">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-bold mb-1">Enrolled</span>
                  <span className="text-sm font-black text-slate-700">
                    {student.enrollment_date ? new Date(student.enrollment_date).getFullYear() : '2023'}
                  </span>
                </div>
              </div>

              {profileHash && (
                <div className="w-full mb-6 p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl relative group">
                  <div className="text-[10px] text-indigo-400 font-black uppercase tracking-widest mb-1 flex justify-between items-center">
                    <span>Student Profile Hash</span>
                    <CopyButton text={profileHash} className="bg-white border text-indigo-500 hover:text-indigo-700 hover:bg-slate-50 shadow-sm" />
                  </div>
                  <div className="font-mono text-xs text-indigo-600 break-all select-all font-semibold">
                    {profileHash}
                  </div>
                </div>
              )}

              <div className="w-full space-y-4 pt-6 border-t border-border/80 text-left text-sm font-medium">
                <div className="flex items-center gap-3 text-text-secondary">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center shrink-0"><Mail size={14}/></div>
                  <span className="truncate">student{student.id}@school.com</span>
                </div>
                <div className="flex items-center gap-3 text-text-secondary">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center shrink-0"><Phone size={14}/></div>
                  <span>+1 (555) 000-0000</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="shadow-sm border-border/60 rounded-2xl">
             <h3 className="font-bold text-text-primary mb-4 flex items-center gap-2 pb-3 border-b border-border/60">
               <ShieldCheck size={18} className="text-green-500" /> Administrative Flags
             </h3>
             <ul className="space-y-3 text-sm font-medium text-text-secondary">
                <li className="flex justify-between border-b pb-2 border-slate-100">
                  <span className="text-slate-500">Academic Standing</span>
                  <span className="text-green-600 font-bold bg-green-50 px-2 rounded">Excellent</span>
                </li>
                <li className="flex justify-between border-b pb-2 border-slate-100">
                  <span className="text-slate-500">Financial Ledger</span>
                  <span className="text-blue-600 font-bold">Clear</span>
                </li>
             </ul>
          </Card>
        </div>

        {/* RIGHT ANALYTICS PANELS */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <Card className="shadow-sm border-border/60 rounded-2xl bg-white p-6">
            <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-3 mb-6 pb-4 border-b">
              <Activity className="text-primary" /> Integrated Analytics Hub
            </h2>

            <p className="text-text-secondary mb-8">Quick tools to assess performance vectors, algorithmic predictions, and granular academic hashes specific to this scholar's record.</p>
            
            <div className="grid sm:grid-cols-2 gap-4">
              <Link href={`/dashboard/analytics/trajectory?student_id=${student.id}`}>
                <div className="p-4 border border-border hover:border-indigo-300 rounded-xl hover:shadow-md transition-all group bg-slate-50 hover:bg-white flex flex-col cursor-pointer">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Activity size={20} />
                  </div>
                  <h4 className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">Trajectory (RATNE)</h4>
                  <p className="text-xs text-text-muted mt-2">View momentum & resilience metrics computed locally.</p>
                </div>
              </Link>
              
              <Link href={`/dashboard/analytics/predictability?student_id=${student.id}`}>
                <div className="p-4 border border-border hover:border-red-300 rounded-xl hover:shadow-md transition-all group bg-slate-50 hover:bg-white flex flex-col cursor-pointer">
                  <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Settings size={20} />
                  </div>
                  <h4 className="font-bold text-slate-800 group-hover:text-red-600 transition-colors">Predictability (PCI)</h4>
                  <p className="text-xs text-text-muted mt-2">Review academic volatility ratings and AI risk flags.</p>
                </div>
              </Link>

              <Link href={`/dashboard/ledger`}>
                <div className="p-4 border border-border hover:border-emerald-300 rounded-xl hover:shadow-md transition-all group bg-slate-50 hover:bg-white flex flex-col cursor-pointer sm:col-span-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <FileKey size={20} />
                  </div>
                  <h4 className="font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">Hash Signature Explorer</h4>
                  <p className="text-xs text-text-muted mt-2">Browse the immutable SATL blockchain specifically verifying {student.first_name}'s academic event history securely.</p>
                </div>
              </Link>
            </div>
          </Card>

          <Card className="shadow-sm border-border/60 rounded-2xl bg-white p-6">
            <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-3 mb-6 pb-4 border-b">
              <Award className="text-purple-500" /> Recent Core Registry
            </h2>
            <div className="text-center py-12 text-text-muted border border-dashed rounded-xl bg-slate-50">
               Access standard <Link href="/dashboard/grades" className="text-primary hover:underline font-medium">Grades</Link> or <Link href="/dashboard/attendance" className="text-primary hover:underline font-medium">Attendance</Link> portals to manage granular daily records.
            </div>
          </Card>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Modify Student Profile">
        <form onSubmit={handleSave} className="space-y-4">
          <Input 
            label="First Name" 
            value={formData.first_name} 
            onChange={e => setFormData({...formData, first_name: e.target.value})} 
            required 
          />
          <Input 
            label="Last Name" 
            value={formData.last_name} 
            onChange={e => setFormData({...formData, last_name: e.target.value})} 
            required 
          />
          <div className="w-full flex flex-col space-y-1.5">
            <label className="text-sm font-semibold text-text-primary">Status</label>
            <select 
              value={formData.status} 
              onChange={e => setFormData({...formData, status: e.target.value})} 
              className="input-field"
              required
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Graduated">Graduated</option>
              <option value="Transferred">Transferred</option>
            </select>
          </div>
          <Input 
            label="Reason for Modification" 
            value={formData.reason} 
            onChange={e => setFormData({...formData, reason: e.target.value})} 
            placeholder="e.g. Corrected name spelling" 
            required 
          />
          <button 
            type="submit" 
            disabled={isSaving}
            className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 rounded-xl shadow-md transition-colors disabled:opacity-70 mt-4"
          >
            {isSaving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
