"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Users, 
  CalendarCheck, 
  GraduationCap, 
  LineChart, 
  Database,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  GraduationCap as GradIcon
} from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [role, setRole] = useState("Admin");
  const [userId, setUserId] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          setRole(payload.role || "Admin");
          setUserId(payload.id || "1");
        } catch(e) {}
      }
    }
  }, []);

  const adminLinks = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { href: "/dashboard/students", label: "Students", icon: <Users size={20} /> },
    { href: "/dashboard/attendance", label: "Attendance", icon: <CalendarCheck size={20} /> },
    { href: "/dashboard/grades", label: "Grades", icon: <GraduationCap size={20} /> },
    { href: "/dashboard/analytics", label: "Academic Analytics", icon: <LineChart size={20} /> },
    { href: "/dashboard/ledger", label: "Ledger Explorer", icon: <Database size={20} /> },
  ];

  const studentLinks = [
    { href: "/dashboard", label: "My Overview", icon: <LayoutDashboard size={20} /> },
    { href: "/dashboard/attendance", label: "My Attendance", icon: <CalendarCheck size={20} /> },
    { href: "/dashboard/grades", label: "My Grades", icon: <GraduationCap size={20} /> },
    { href: "/dashboard/analytics", label: "My Analytics", icon: <LineChart size={20} /> },
    { href: "/dashboard/ledger", label: "My Hash Ledger", icon: <Database size={20} /> },
  ];

  const links = role === "Student" ? studentLinks : adminLinks;

  return (
    <aside
      className={`bg-primary-dark text-white border-r border-primary-dark flex flex-col transition-all duration-300 shadow-xl z-20 ${
        collapsed ? "w-[80px]" : "w-64"
      }`}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/10 relative">
        {!collapsed && (
          <div className="font-extrabold text-xl tracking-wide flex items-center gap-2 animate-fade-in text-white">
            <div className="w-8 h-8 bg-accent rounded-lg flex justify-center items-center shadow-lg">BS</div>
            Blue Sky
          </div>
        )}
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className={`p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors ${collapsed ? "mx-auto" : ""}`}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
      
      <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto custom-scrollbar">
        <div className={`flex items-center gap-2 px-3 mb-6 transition-all duration-300 ${collapsed ? "opacity-0 h-0 hidden" : "opacity-100"}`}>
          <div className="p-2 bg-white/10 rounded-lg text-accent">
            {role === "Student" ? <GradIcon size={16} /> : <ShieldAlert size={16} />}
          </div>
          <div className="flex flex-col">
             <span className="text-[10px] text-white/50 uppercase font-black tracking-widest">Logged in as</span>
             <span className="text-sm font-bold text-white/90">{role}</span>
          </div>
        </div>

        <div className={`text-xs font-semibold text-white/40 uppercase tracking-widest mb-4 px-3 transition-opacity duration-300 ${collapsed ? "opacity-0 h-0 overflow-hidden" : "opacity-100"}`}>
          Main Menu
        </div>
        
        {links.map(({ href, label, icon }) => {
          const isActive = pathname === href || pathname.startsWith(href) && href !== '/dashboard';
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative
                ${isActive ? "bg-accent shadow-lg text-white" : "text-white/70 hover:bg-white/10 hover:text-white"}`}
            >
              <div className={`flex-shrink-0 transition-transform duration-200 ${isActive ? "scale-110" : "group-hover:scale-110"}`}>
                {icon}
              </div>
              <span className={`font-medium whitespace-nowrap transition-all duration-300 ${collapsed ? "opacity-0 w-0 hidden" : "opacity-100 w-auto"}`}>
                {label}
              </span>
              
              {collapsed && (
                <div className="absolute left-full ml-2 px-3 py-1.5 bg-gray-900 text-white text-xs font-medium rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap shadow-lg z-50">
                  {label}
                </div>
              )}
            </Link>
          );
        })}
      </nav>
      
      {!collapsed && (
        <div className="p-4 border-t border-white/10">
          <div className="bg-white/5 p-4 rounded-xl border border-white/10 relative overflow-hidden group hover:border-white/20 transition-colors">
            <h4 className="text-sm font-bold text-white mb-1"><span className="text-accent">Enterprise</span> Engine</h4>
            <p className="text-xs text-white/50 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Modules Active [Secure]</p>
          </div>
        </div>
      )}
    </aside>
  );
}
