"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from 'next/navigation';
import { Home, Library, Users, UploadCloud, Link2, MoreVertical, User, CreditCard, HardDrive, Mail, LogOut, ChevronsUpDown, Bug, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useAuth } from "@/components/auth/AuthContext";

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Fonction pour déterminer les classes CSS du lien
  const getLinkClass = (path: string) => {
    const isActive = pathname === path;
    const baseClass = `flex items-center justify-between py-3 rounded-xl cursor-pointer transition-all duration-300 font-medium text-sm overflow-hidden ${isCollapsed ? 'px-[30px]' : 'px-4'}`;

    if (isActive) {
      // Style actif : Fond clair, texte blanc, bordure visible
      return `${baseClass} bg-[#1a1a1a] text-white border border-[#333] hover:border-white/20`;
    }

    // Style inactif : Texte gris, hover blanc, fond transparent
    return `${baseClass} text-zinc-400 hover:text-white hover:bg-[#111] border border-transparent`;
  };

  return (
    <aside className={`relative bg-[#050505] border-r border-[#222] flex flex-col z-20 shrink-0 hidden md:flex h-full transition-all duration-300 ${isCollapsed ? 'w-24' : 'w-72'}`}>

      {/* HEADER / LOGO */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-2 translate-x-full top-8 text-zinc-400 hover:text-white transition-colors p-2 rounded-full bg-[#111] border border-[#333] hover:bg-[#222] z-50 flex items-center justify-center cursor-pointer shadow-lg"
        title={isCollapsed ? "Ouvrir la barre latérale" : "Fermer la barre latérale"}
      >
        {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
      </button>

      {/* HEADER / LOGO */}
      <div className="h-32 flex items-center justify-center border-b border-transparent w-full">
        {!isCollapsed && (
          <div className="relative w-40 h-20 shrink-0">
            <Image
              src="/logo.png"
              alt="Rawdio Logo"
              fill
              sizes="160px"
              priority
              className="object-contain"
            />
          </div>
        )}
        {isCollapsed && (
          <div className="relative w-20 h-12 shrink-0">
            <Image
              src="/logo.png"
              alt="Rawdio Logo"
              fill
              sizes="80px"
              priority
              className="object-contain"
            />
          </div>
        )}
      </div>

      {/* MENU */}
      <nav className={`p-4 flex-1 overflow-y-auto ${isCollapsed ? 'px-2' : ''}`}>
        <div className="space-y-2">
          <Link href="/dashboard" className={getLinkClass("/dashboard")} title="Accueil">
            <div className="flex items-center gap-3">
              <Home size={20} className="shrink-0" />
              <span className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap ${isCollapsed ? 'opacity-0 max-w-0' : 'opacity-100 max-w-[200px]'}`}>
                Accueil
              </span>
            </div>
          </Link>
          <Link href="/upload" className={getLinkClass("/upload")} title="Uploader un son">
            <div className="flex items-center gap-3">
              <UploadCloud size={20} className="shrink-0" />
              <span className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap ${isCollapsed ? 'opacity-0 max-w-0' : 'opacity-100 max-w-[200px]'}`}>
                Uploader un son
              </span>
            </div>
          </Link>
          <Link href="/library" className={getLinkClass("/library")} title="Bibliothèque">
            <div className="flex items-center gap-3">
              <Library size={20} className="shrink-0" />
              <span className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap ${isCollapsed ? 'opacity-0 max-w-0' : 'opacity-100 max-w-[200px]'}`}>
                Bibliothèque
              </span>
            </div>
          </Link>
          <Link href="/fanlink" className={getLinkClass('/fanlink')} title="Fan Link">
            <div className="flex items-center gap-3">
              <Link2 size={20} className="shrink-0" />
              <span className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap ${isCollapsed ? 'opacity-0 max-w-0' : 'opacity-100 max-w-[200px]'}`}>
                Fan Link
              </span>
            </div>
            <span className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap ${isCollapsed ? 'opacity-0 max-w-0 border-transparent px-0' : 'opacity-100 max-w-[100px] border-green-500/30 px-2'} text-xs bg-green-500/20 text-green-400 border font-bold py-0.5 rounded-full`}>
              Nouveau
            </span>
          </Link>
        </div>
      </nav>

      <div className={`mt-auto transition-all duration-300 ease-in-out overflow-hidden ${isCollapsed ? 'opacity-0 max-h-0 pointer-events-none' : 'opacity-100 max-h-24 px-4'}`}>
        <Link href="/contact?type=bug" className="w-full group flex items-center justify-center gap-2 rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm font-medium text-yellow-300 transition-colors hover:bg-yellow-500/20 hover:border-yellow-500/50" title="Signaler un bug">
          <Bug size={16} className="shrink-0" />
          <span className="whitespace-nowrap">Signaler un bug</span>
        </Link>
      </div>

      {/* USER MENU */}
      {user && (
        <div className={`transition-all duration-300 ease-in-out ${isCollapsed ? 'opacity-0 max-h-0 pointer-events-none py-0 px-4 overflow-hidden' : 'opacity-100 max-h-32 px-4 py-4 overflow-visible'}`}>
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className={`cursor-pointer border border-transparent flex items-center gap-3 w-full p-2 rounded-xl transition-colors ${isUserMenuOpen ? 'bg-[#1a1a1a]' : 'hover:bg-[#111]'}`}
            >
              <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
                <User size={16} className="text-zinc-400" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <div className="text-sm font-semibold text-white truncate">{user.displayName}</div>
                <div className="text-xs text-zinc-400 truncate">{user.email}</div>
              </div>
              <ChevronsUpDown size={16} className="text-zinc-500 shrink-0" />
            </button>

            {isUserMenuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsUserMenuOpen(false)}></div>
                <div className={`absolute bottom-full mb-2 bg-[#111] border border-[#333] rounded-xl shadow-2xl z-20 overflow-hidden py-1 left-0 w-full`}>
                  <div className="px-4 py-2 border-b border-[#222] mb-1">
                    <div className="text-sm font-semibold text-white truncate">{user.displayName}</div>
                    <div className="text-xs text-zinc-400 truncate">{user.email}</div>
                  </div>
                  <Link href="/account" onClick={() => setIsUserMenuOpen(false)} className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
                    <User size={16} /> <span>Mon compte</span>
                  </Link>
                  <Link href="/subscription" onClick={() => setIsUserMenuOpen(false)} className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
                    <CreditCard size={16} /> <span>Abonnement</span>
                  </Link>
                  <Link href="/storage" onClick={() => setIsUserMenuOpen(false)} className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
                    <HardDrive size={16} /> <span>Stockage</span>
                  </Link>
                  <Link href="/contact" onClick={() => setIsUserMenuOpen(false)} className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
                    <Mail size={16} /> <span>Contact</span>
                  </Link>
                  <div className="h-px bg-[#222] my-1"></div>
                  <button onClick={() => { logout(); setIsUserMenuOpen(false); }} className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2 transition-colors cursor-pointer">
                    <LogOut size={16} /> <span>Se déconnecter</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* VERSION */}
      <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isCollapsed ? 'opacity-0 max-h-0 pointer-events-none pb-0 pt-0' : 'opacity-100 max-h-12 pb-4 pt-2'}`}>
        <div className="text-xs text-zinc-700 font-mono text-center whitespace-nowrap">
          v1.1.1 | <Link href="/legal" className="hover:text-zinc-300 transition-colors">Mentions légales</Link>
        </div>
      </div>
    </aside>
  );
}
