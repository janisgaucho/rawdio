"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, BarChart3, ChevronDown } from 'lucide-react';

export default function EmailingMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuRef]);

  // Fermer le menu lors d'un changement de route
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const isActive = pathname.startsWith('/admin/emailing');

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer ${isActive ? 'text-white' : 'text-zinc-400 hover:text-white'}`}
      >
        Emailing
        <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-4 w-48 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="p-1 flex flex-col gap-1">
            <Link 
              href="/admin/emailing" 
              className={`flex items-center gap-2 w-full px-3 py-2.5 text-sm rounded-lg transition-colors cursor-pointer ${pathname === '/admin/emailing' ? 'bg-indigo-500/10 text-indigo-400' : 'text-zinc-300 hover:bg-zinc-800'}`}
            >
              <Mail size={16} />
              Nouvel envoi
            </Link>
            <Link 
              href="/admin/emailing/history" 
              className={`flex items-center gap-2 w-full px-3 py-2.5 text-sm rounded-lg transition-colors cursor-pointer ${pathname === '/admin/emailing/history' ? 'bg-indigo-500/10 text-indigo-400' : 'text-zinc-300 hover:bg-zinc-800'}`}
            >
              <BarChart3 size={16} />
              Historique & Stats
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
