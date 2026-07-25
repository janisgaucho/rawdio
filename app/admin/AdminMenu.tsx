"use client";

import React, { useState, useEffect, useRef } from 'react';
import { MoreVertical, LogOut, ExternalLink } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthContext';

const menuLinks = [
  { name: 'Cloudflare R2', href: 'https://dash.cloudflare.com/' },
  { name: 'Firebase', href: 'https://console.firebase.google.com/' },
  { name: 'Resend', href: 'https://resend.com/login' },
  { name: 'Google Cloud', href: 'https://console.cloud.google.com/' },
];

export default function AdminMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const { logout } = useAuth();
  const menuRef = useRef<HTMLDivElement>(null);

  // Ferme le menu si on clique en dehors
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuRef]);

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 hover:bg-zinc-800 rounded-full transition-colors cursor-pointer"
      >
        <MoreVertical className="w-5 h-5 text-zinc-300" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-zinc-900 border border-zinc-800 rounded-lg shadow-lg z-10 py-1">
          <div className="px-3 py-2 text-xs text-zinc-500">Raccourcis</div>
          {menuLinks.map(link => (
            <a
              key={link.name}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between w-full px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              {link.name}
              <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
            </a>
          ))}
          <div className="my-1 h-px bg-zinc-800" />
          <button
            onClick={logout}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </button>
        </div>
      )}
    </div>
  );
}