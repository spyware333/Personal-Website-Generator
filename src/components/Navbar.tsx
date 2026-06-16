import React from 'react';
import { Sparkles, LogOut, Globe, User as UserIcon } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  onGoToDashboard?: () => void;
}

export default function Navbar({ user, onLogout, onGoToDashboard }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand logo */}
        <div 
          onClick={onGoToDashboard} 
          className="flex cursor-pointer items-center gap-2.5 transition active:scale-95"
          id="navbar-brand-logo"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-500/10">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-gray-900 sm:text-lg">Portfolioly</span>
            <span className="hidden ml-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 sm:inline-block">SaaS MVP</span>
          </div>
        </div>

        {/* User state control */}
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="hidden flex-col items-end sm:flex text-right">
                <span className="text-xs font-semibold text-gray-900">@{user.username}</span>
                <span className="text-[10px] text-gray-400">{user.email}</span>
              </div>
              
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-50 border border-gray-100 text-gray-600">
                <UserIcon className="h-4.5 w-4.5" />
              </div>

              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50 hover:text-gray-900 active:scale-95"
                id="btn-navbar-logout"
                title="Log out from your account"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-xs text-gray-400 font-mono">
              <Sparkles className="h-3.5 w-3.5 text-emerald-500 animate-pulse" />
              <span>Instantly Deployed Portfolios</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
