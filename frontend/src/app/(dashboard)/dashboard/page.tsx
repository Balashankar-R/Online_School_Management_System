"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Table, TableRow, TableCell } from "@/components/ui/Table";
import { AttendanceTrendChart } from "@/components/charts/AttendanceTrendChart";
import { GradeDistributionChart } from "@/components/charts/GradeDistributionChart";
import { Users as UsersIcon, CalendarClock, GraduationCap, ClipboardList, TrendingUp, Sparkles, BookOpen, Activity, Lock, ScanLine } from "lucide-react";
import Link from "next/link";
import { CopyButton } from "@/components/ui/CopyButton";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

type Student = { id: number; first_name: string; last_name: string; status?: string; attendanceRate?: string; avgGrade?: string };

export default function DashboardPage() {
  const [role, setRole] = useState("Admin");
  const [userId, setUserId] = useState("1");
  const [stats, setStats] = useState({
    students: 0,
    attendanceRate: 0,
    avgGrade: 0,
    assignments: 0,
  });
  const [profileHash, setProfileHash] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceTrend, setAttendanceTrend] = useState<any[]>([]);
  const [gradeBuckets, setGradeBuckets] = useState<any[]>([]);

  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!t) {
      window.location.href = "/login";
      return;
    }

    let currentRole = "Admin";
    let currentUserId = "1";
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      currentRole = payload.role || "Admin";
      currentUserId = String(payload.id || "1");
      setRole(currentRole);
      setUserId(currentUserId);
    } catch(e) {}

    const headers = { Authorization: `Bearer ${t}` };

    if (currentRole === "Student") {
      fetch(`${API_URL}/students/${currentUserId}/profile-hash`, { headers })
        .then(r => r.json())
        .then(data => setProfileHash(data.hash || ""))
        .catch(() => {});
    }

    Promise.all([
      fetch(`${API_URL}/students`, { headers }).then((r) => r.json()).catch(() => []),
      fetch(`${API_URL}/attendance`, { headers }).then((r) => r.json()).catch(() => []),
      fetch(`${API_URL}/grades`, { headers }).then((r) => r.json()).catch(() => []),
      fetch(`${API_URL}/assignments`, { headers }).then((r) => r.json()).catch(() => []),
    ]).then(([studentsList, attendanceList, gradesList, assignmentsList]) => {
        const sList = Array.isArray(studentsList) ? studentsList : [];
        const aList = Array.isArray(attendanceList) ? attendanceList : [];
        const gList = Array.isArray(gradesList) ? gradesList : [];
        const asList = Array.isArray(assignmentsList) ? assignmentsList : [];

        // Processing Logic
        const sListWithData = sList.slice(0, 5).map((s: any) => {
          const sAttendance = aList.filter((a: any) => a.student_id === s.id);
          const attRate = sAttendance.length ? Math.round((sAttendance.filter((a: any) => a.status === 'Present').length / sAttendance.length) * 100) + '%' : 'N/A';
          const sGrades = gList.filter((g: any) => g.student_id === s.id);
          const avgGr = sGrades.length ? Math.round(sGrades.reduce((sum: number, g: any) => sum + Number(g.marks_obtained || 0), 0) / sGrades.length) : 'N/A';
          return { ...s, attendanceRate: attRate, avgGrade: avgGr };
        });
        setStudents(sListWithData);

        if (currentRole === "Student") {
          setStats({
            students: 1,
            attendanceRate: aList.length ? Math.round((aList.filter((a: any) => a.status === "Present").length / aList.length) * 100) : 0,
            avgGrade: gList.length ? Math.round((gList.reduce((sum: number, g: any) => sum + Number(g.marks_obtained || 0), 0) / gList.length) * 10) / 10 : 0,
            assignments: gList.length
          });
        } else {
          setStats({ 
            students: sList.length, 
            attendanceRate: aList.length ? Math.round((aList.filter((a) => a.status === "Present").length / aList.length) * 100) : 0, 
            avgGrade: gList.length ? Math.round((gList.reduce((s, g) => s + Number(g.marks_obtained || 0),0) / gList.length) * 10) / 10 : 0, 
            assignments: asList.length 
          });
        }

        const byDate: Record<string, any> = {};
        for (const a of aList) {
          if (!byDate[a.date]) byDate[a.date] = { present: 0, total: 0 };
          byDate[a.date].total += 1;
          if (a.status === "Present") byDate[a.date].present += 1;
        }
        setAttendanceTrend(Object.entries(byDate).sort(([d1],[d2]) => d1 < d2 ? -1 : 1).map(([d, v]) => ({ date: d, rate: v.total ? Math.round((v.present / v.total) * 100) : 0 })).slice(-7));

        const buckets = [
          { label: "0–49", min: 0, max: 49 },
          { label: "50–69", min: 50, max: 69 },
          { label: "70–84", min: 70, max: 84 },
          { label: "85–100", min: 85, max: 100 },
        ];
        setGradeBuckets(buckets.map((b) => ({
          label: b.label,
          count: gList.filter((g) => Number(g.marks_obtained || 0) >= b.min && Number(g.marks_obtained || 0) <= b.max).length,
        })));

      });
  }, []);

  if (role === "Student") {
    return (
      <div className="space-y-8 animate-fade-in pb-12">
        <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-800 rounded-3xl p-8 lg:p-10 shadow-2xl relative overflow-hidden group">
           <div className="absolute right-0 top-0 w-1/2 h-full bg-white opacity-5 mix-blend-overlay rotate-12 translate-x-1/4 scale-150 transform transition-transform group-hover:rotate-[25deg] duration-1000"></div>
           <div className="absolute left-0 bottom-0 w-64 h-64 bg-indigo-500 rounded-full blur-[100px] opacity-40"></div>
           
           <div className="relative z-10 flex flex-col md:flex-row gap-6 md:justify-between md:items-center">
             <div className="text-white space-y-2">
                <div className="inline-flex items-center gap-2 bg-indigo-900/50 border border-indigo-400/30 px-3 py-1 rounded-full text-indigo-100 text-[10px] uppercase font-black tracking-widest shadow-inner backdrop-blur-sm mb-2">
                  <BookOpen size={12} className="text-indigo-300" /> Student Portal
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight">Welcome back</h1>
                <p className="text-indigo-200 font-medium max-w-xl text-sm leading-relaxed">
                  View your academic reports, track your daily attendance, and explore your learning trajectory all in one place.
                </p>
             </div>
             
             <div className="flex gap-4">
               <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 text-center shadow-2xl">
                  <span className="block text-slate-300 text-[10px] uppercase font-black tracking-widest mb-1">Global Att.</span>
                  <span className="text-4xl font-black text-white px-2">{stats.attendanceRate}%</span>
               </div>
               <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 text-center shadow-2xl">
                  <span className="block text-slate-300 text-[10px] uppercase font-black tracking-widest mb-1">Avg Grade</span>
                  <span className="text-4xl font-black text-white px-2">{stats.avgGrade}%</span>
               </div>
             </div>
           </div>
           
           {profileHash && (
             <div className="relative z-10 mt-8 pt-6 border-t border-indigo-500/30 flex flex-col md:flex-row gap-4 justify-between items-center bg-indigo-900/40 p-5 rounded-2xl border border-indigo-400/20 shadow-inner">
               <div className="flex items-center gap-3">
                 <div className="p-2 bg-indigo-500/20 text-indigo-300 rounded-lg"><ScanLine size={20} /></div>
                 <div>
                   <p className="text-xs uppercase tracking-widest font-black text-indigo-300">Student Profile Hash</p>
                   <p className="font-mono text-sm text-indigo-100 font-semibold mt-0.5 break-all max-w-[250px] sm:max-w-md">{profileHash}</p>
                 </div>
               </div>
               <CopyButton text={profileHash} className="bg-indigo-500/30 text-indigo-100 border border-indigo-400/30 hover:bg-indigo-500/50 shadow-sm px-4 py-2 font-bold uppercase text-[10px] flex items-center gap-2 w-full md:w-auto justify-center" />
             </div>
           )}
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
           <Link href="/dashboard/grades">
             <Card className="hover:-translate-y-1 transition-transform cursor-pointer border-t-4 border-t-purple-500 shadow-lg group relative overflow-hidden bg-white">
                <div className="absolute -right-4 -bottom-4 bg-purple-50 w-24 h-24 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                <div className="absolute -right-2 -bottom-2 text-purple-200 group-hover:text-purple-300 transition-colors">
                  <BookOpen size={64} />
                </div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-4 relative z-10"><BookOpen size={16} className="text-purple-500"/> Transcripts</p>
                <p className="text-sm font-bold text-slate-800 relative z-10 w-2/3 leading-relaxed">Review your transcripts and recent test grades.</p>
             </Card>
           </Link>
           <Link href="/dashboard/attendance">
             <Card className="hover:-translate-y-1 transition-transform cursor-pointer border-t-4 border-t-emerald-500 shadow-lg group relative overflow-hidden bg-white">
                <div className="absolute -right-4 -bottom-4 bg-emerald-50 w-24 h-24 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                <div className="absolute -right-2 -bottom-2 text-emerald-200 group-hover:text-emerald-300 transition-colors">
                  <CalendarClock size={64} />
                </div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-4 relative z-10"><CalendarClock size={16} className="text-emerald-500"/> Attendance</p>
                <p className="text-sm font-bold text-slate-800 relative z-10 w-2/3 leading-relaxed">View your attendance history and absent records.</p>
             </Card>
           </Link>
           <Link href={`/dashboard/analytics/trajectory?student_id=${userId}`}>
             <Card className="hover:-translate-y-1 transition-transform cursor-pointer border-t-4 border-t-rose-500 shadow-lg group relative overflow-hidden bg-white">
                <div className="absolute -right-4 -bottom-4 bg-rose-50 w-24 h-24 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                <div className="absolute -right-2 -bottom-2 text-rose-200 group-hover:text-rose-300 transition-colors">
                  <Activity size={64} />
                </div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-4 relative z-10"><Activity size={16} className="text-rose-500"/> Trajectories</p>
                <p className="text-sm font-bold text-slate-800 relative z-10 w-2/3 leading-relaxed">Track your learning progress and predictive analytics.</p>
             </Card>
           </Link>
        </div>
      </div>
    );
  }

  // --- ADMIN DASHBOARD VIEW ---
  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="flex flex-col justify-between border-l-4 border-l-primary relative overflow-hidden group bg-white shadow-sm">
          <div className="absolute -right-6 -top-6 text-primary/5 group-hover:scale-110 transition-transform duration-500">
            <UsersIcon size={120} />
          </div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <p className="font-extrabold text-slate-400 uppercase tracking-widest text-xs">Total Students</p>
            <div className="p-2 bg-primary/10 text-primary rounded-lg"><UsersIcon size={20} /></div>
          </div>
          <div className="relative z-10">
            <p className="text-4xl font-black text-slate-800">{stats.students}</p>
            <p className="text-[11px] text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-1 mt-2">
              <TrendingUp size={14} /> Global Enrollment
            </p>
          </div>
        </Card>

        <Card className="flex flex-col justify-between border-l-4 border-l-accent relative overflow-hidden group bg-white shadow-sm">
          <div className="absolute -right-6 -top-6 text-accent/5 group-hover:scale-110 transition-transform duration-500">
            <CalendarClock size={120} />
          </div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <p className="font-extrabold text-slate-400 uppercase tracking-widest text-xs">Attendance Rate</p>
            <div className="p-2 bg-accent/10 text-accent rounded-lg"><CalendarClock size={20} /></div>
          </div>
          <div className="relative z-10">
            <p className="text-4xl font-black text-slate-800">{stats.attendanceRate}%</p>
            <p className="text-[11px] text-emerald-600 font-bold uppercase tracking-wider mt-2">Target Ratio Met</p>
          </div>
        </Card>

        <Card className="flex flex-col justify-between border-l-4 border-l-purple-500 relative overflow-hidden group bg-white shadow-sm">
          <div className="absolute -right-6 -top-6 text-purple-500/5 group-hover:scale-110 transition-transform duration-500">
            <GraduationCap size={120} />
          </div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <p className="font-extrabold text-slate-400 uppercase tracking-widest text-xs">Average Grade</p>
            <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><GraduationCap size={20} /></div>
          </div>
          <div className="relative z-10">
            <p className="text-4xl font-black text-slate-800">{stats.avgGrade}%</p>
            <p className="text-[11px] text-purple-600 font-bold uppercase tracking-wider mt-2">Overall Module Average</p>
          </div>
        </Card>

        <Card className="flex flex-col justify-between border-l-4 border-l-orange-500 relative overflow-hidden group bg-white shadow-sm">
          <div className="absolute -right-6 -top-6 text-orange-500/5 group-hover:scale-110 transition-transform duration-500">
            <ClipboardList size={120} />
          </div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <p className="font-extrabold text-slate-400 uppercase tracking-widest text-xs">Tests</p>
            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg"><ClipboardList size={20} /></div>
          </div>
          <div className="relative z-10">
            <p className="text-4xl font-black text-slate-800">{stats.assignments}</p>
            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mt-2">Records Submitted</p>
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-sm border-slate-200 bg-white">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-sm uppercase tracking-wider font-extrabold text-slate-800">Global Attendance Trajectory</h2>
            <Badge variant="neutral">7-Day Sweep</Badge>
          </div>
          <div className="h-72">
            <AttendanceTrendChart data={attendanceTrend} />
          </div>
        </Card>
        <Card className="shadow-sm border-slate-200 bg-white">
          <h2 className="text-sm uppercase tracking-wider font-extrabold text-slate-800 mb-6">Grade Block Distribution</h2>
          <div className="h-72">
            <GradeDistributionChart data={gradeBuckets} />
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-3 shadow-sm border-slate-200 p-0 overflow-hidden bg-white flex flex-col">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <h2 className="text-sm uppercase tracking-wider font-extrabold text-slate-800">Top Regional Directory Subset</h2>
            <Link href="/dashboard/students" className="text-xs font-black uppercase text-indigo-500 hover:text-indigo-700 tracking-wider">Expand Registry ➡</Link>
          </div>
          <div className="flex-1 overflow-x-auto">
            <Table headers={["Core Identifier", "Status", "Presence Factor", "Net Yield"]}>
               {students.map((s) => (
                  <TableRow key={s.id} className="hover:bg-slate-50/50 cursor-pointer transition-colors" onClick={() => window.location.href = `/dashboard/students/${s.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-black text-xs border border-indigo-100 shadow-sm">
                          {s.first_name[0]}{s.last_name[0]}
                        </div>
                        <span className="font-extrabold text-slate-800">{s.first_name} {s.last_name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={s.status === 'Active' ? 'success' : 'neutral'}>
                        {s.status || 'Active'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                       <span className="text-slate-500 font-bold">{s.attendanceRate}</span>
                    </TableCell>
                    <TableCell>
                       <span className="font-black text-indigo-600 px-2 py-0.5 bg-indigo-50 rounded-md border border-indigo-200">{s.avgGrade !== 'N/A' ? `${s.avgGrade}%` : '--'}</span>
                    </TableCell>
                  </TableRow>
               ))}
               {students.length === 0 && (
                 <TableRow>
                   <TableCell colSpan={4} className="text-center py-10 font-bold text-slate-400">Registry scanning failed or empty.</TableCell>
                 </TableRow>
               )}
            </Table>
          </div>
        </Card>
      </div>

    </div>
  );
}
