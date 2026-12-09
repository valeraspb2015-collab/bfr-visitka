import React from "react";
import { Link } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../auth/AuthContext";

export const AppHeader = ({ children }: { children?: React.ReactNode }) => {
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-[#f3f2ee]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" data-testid="header-home-link" className="min-w-0">
          <div className="font-display text-sm font-semibold text-stone-900">Визитки БФР</div>
          <div data-testid="header-user-email" className="truncate text-xs text-stone-500">{user?.email ?? user?.name ?? "Участник"}</div>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {children}
          <button
            data-testid="logout-button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-stone-600 transition-colors hover:bg-stone-200/60 hover:text-stone-900"
          >
            <LogOut className="h-4 w-4" /> Выйти
          </button>
        </div>
      </div>
    </header>
  );
};
