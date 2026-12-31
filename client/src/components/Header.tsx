
"use client";

import { Menu, Bell, UserRound } from "lucide-react";

interface HeaderProps {
  onMenuClick: () => void;
  name: string;
}

export default function Header({
  onMenuClick,
  name
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 md:px-8 py-4 flex items-center justify-between">

      <div className="flex items-center gap-3">

        <button
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-lg hover:bg-slate-100"
          aria-label="Open navigation"
        >
          <Menu size={23} />
        </button>

        <div>
          <h2 className="font-bold text-lg text-slate-800">
            Admin Dashboard
          </h2>

          <p className="text-xs text-slate-500">
            Smart Campus Management
          </p>
        </div>

      </div>

      <div className="flex items-center gap-3">

        <button
          className="p-2 rounded-full bg-slate-100 text-slate-600"
          aria-label="Notifications"
        >
          <Bell size={19} />
        </button>

        <div className="flex items-center gap-2">

          <div className="w-9 h-9 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
            <UserRound size={20} />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-700">
              {name}
            </p>
            <p className="text-xs text-slate-400">
              Administrator
            </p>
          </div>

        </div>

      </div>

    </header>
  );
}
