import React from "react";
import { Outlet, NavLink } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import Logo from "@/components/homebase/Logo";
import { navItems } from "@/components/homebase/navItems";
import { LogOut } from "lucide-react";

export default function Layout() {
  return (
    <div className="min-h-screen bg-[#F7F5EF] font-body text-emerald-950">
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[248px] flex-col border-r border-emerald-900/8 bg-[#FBFAF6] px-5 py-7">
        <Logo />
        <nav className="mt-9 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-emerald-900 text-emerald-50 shadow-sm"
                    : "text-emerald-900/65 hover:bg-emerald-900/5 hover:text-emerald-900"
                }`
              }
            >
              <span className="text-base">{item.emoji}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={() => base44.auth.logout()}
          className="mt-auto flex items-center gap-2 px-3.5 py-2.5 text-xs text-emerald-900/45 hover:text-emerald-900 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign out
        </button>
      </aside>

      <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between px-5 h-16 bg-[#FBFAF6]/90 backdrop-blur border-b border-emerald-900/8">
        <Logo />
        <button onClick={() => base44.auth.logout()} className="text-emerald-900/45">
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      <main className="lg:pl-[248px]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-8 sm:py-12 pb-28 lg:pb-16">
          <Outlet />
        </div>
      </main>

      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-20 grid grid-cols-4 gap-0.5 border-t border-emerald-900/8 bg-[#FBFAF6]/95 backdrop-blur px-1 pt-2 pb-3">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] transition-colors ${
                isActive ? "text-emerald-900 font-semibold" : "text-emerald-900/45"
              }`
            }
          >
            <span className="text-base leading-none">{item.emoji}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}