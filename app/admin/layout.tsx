import React from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import AdminMenu from './AdminMenu';
import EmailingMenu from './EmailingMenu';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white flex flex-col">
      <header className="sticky top-0 z-30 bg-[#0a0a0c]/90 backdrop-blur-xl border-b border-zinc-800 shrink-0">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <ShieldAlert size={24} className="text-red-500" />
            <h1 className="text-xl font-bold tracking-tight">Administration</h1>
          </Link>
          <div className="flex items-center gap-6">
            <EmailingMenu />
            <AdminMenu />
          </div>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}