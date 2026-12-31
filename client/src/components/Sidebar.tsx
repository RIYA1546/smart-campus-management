
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarCheck,
  BookOpen,
  ClipboardList,
  Wallet,
  Settings,
  LogOut,
  X
} from "lucide-react";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Students", path: "/students", icon: Users },
  { name: "Faculty", path: "/faculty", icon: GraduationCap },
  { name: "Attendance", path: "/attendance", icon: CalendarCheck },
  { name: "Courses", path: "/courses", icon: BookOpen },
  { name: "Assignments", path: "/assignments", icon: ClipboardList },
  { name: "Fees", path: "/fees", icon: Wallet },
  { name: "Settings", path: "/settings", icon: Settings }
];

export default function Sidebar({
  open,
  onClose
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  };

  return (
    <>
      {open && (
        <button
          aria-label="Close menu overlay"
          onClick={onClose}
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
        />
      )}

      <aside className={`
        fixed md:sticky top-0 left-0 z-50
        h-screen w-64 shrink-0 bg-white border-r border-slate-200
        flex flex-col p-5 transition-transform duration-300
        ${open ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>

        <div className="flex justify-between items-center mb-10">

          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-3 rounded-xl">
              <GraduationCap size={24} />
            </div>

            <div>
              <h1 className="font-bold text-lg text-slate-800">
                Smart Campus
              </h1>
              <p className="text-xs text-slate-400">
                Management System
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="md:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>

        </div>

        <p className="text-xs font-bold text-slate-400 mb-4">
          MAIN MENU
        </p>

        <nav className="space-y-2 flex-1 overflow-y-auto">

          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.path;

            return (
              <Link
                href={item.path}
                key={item.path}
                onClick={onClose}
                className={`
                  flex items-center gap-3 p-3 rounded-xl text-sm font-medium
                  transition
                  ${active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"}
                `}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}

        </nav>

        <button
          onClick={logout}
          className="flex items-center gap-3 text-red-500 hover:bg-red-50 p-3 rounded-xl text-sm font-medium"
        >
          <LogOut size={19} />
          Logout
        </button>

      </aside>
    </>
  );
}
