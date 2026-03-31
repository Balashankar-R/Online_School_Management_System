"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Search, Settings, LogOut, User as UserIcon } from "lucide-react";
import { Dropdown } from "@/components/ui/Dropdown";

export function Topbar() {
  const pathname = usePathname();
  
  // Format pathname into breadcrumbs
  const pathSegments = pathname.split('/').filter(p => p);
  const title = pathSegments.length > 1 
    ? pathSegments[1].charAt(0).toUpperCase() + pathSegments[1].slice(1)
    : "Overview";

  const [role, setRole] = useState("Admin");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          setRole(payload.role || "Admin");
        } catch(e) {}
      }
    }
  }, []);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
  };

  const handleProfile = () => {
    if (typeof window !== "undefined") {
      window.location.href = role === "Student" ? "/dashboard" : "/dashboard/settings";
    }
  };

  const handleSettings = () => {
    if (typeof window !== "undefined") {
      window.location.href = "/dashboard/settings";
    }
  };

  const userDropdownItems = [
    { label: "Profile", icon: <UserIcon size={16} />, onClick: handleProfile },
    { label: "Settings", icon: <Settings size={16} />, onClick: handleSettings },
    { label: "Logout", icon: <LogOut size={16} />, danger: true, onClick: handleLogout },
  ];

  return (
    <header className="h-16 border-b border-border bg-white flex items-center justify-between px-6 sticky top-0 z-10 shadow-sm">
      <div className="flex items-center gap-4">
        {/* Breadcrumb / Title */}
        <div>
          <h1 className="text-xl font-bold text-text-primary capitalize">{title.replace("-", " ")}</h1>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        {/* Global Search */}
        <div className="relative hidden md:block w-64">
           <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
           <input 
             type="text" 
             placeholder="Search students, classes..." 
             className="w-full h-9 pl-9 pr-4 bg-background-light border border-border rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
           />
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-3 border-l border-border pl-6">
          <Link href="/" className="text-sm font-medium text-primary hover:text-primary-dark transition-colors mr-2">
            View Live Site
          </Link>
          
          <button className="p-2 rounded-full hover:bg-background-light text-text-secondary hover:text-primary transition-colors relative">
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
          </button>
          
          <Dropdown
            align="right"
            items={userDropdownItems}
            trigger={
              <button className="flex items-center gap-2 p-1 pl-2 pr-3 bg-background-light rounded-full border border-border hover:border-primary/50 transition-colors">
                <div className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center font-bold text-xs shadow-inner uppercase">
                  {role.substring(0, 2)}
                </div>
                <span className="text-sm font-semibold text-text-primary hidden sm:block">{role}</span>
              </button>
            }
          />
        </div>
      </div>
    </header>
  );
}
