"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from 'next/navigation';
import { Menu, Home, Library, ListMusic, Users, UploadCloud, Link2, MoreVertical, User, CreditCard, HardDrive, Mail, LogOut, ChevronsUpDown, Bug, PanelLeftClose, PanelLeftOpen, MicVocal, KeyboardMusic, SlidersVertical, SquarePen } from 'lucide-react';
import { useAuth } from "@/components/auth/AuthContext";
import { Sheet, SheetContent, SheetTitle, SheetClose } from "@/components/ui/sheet";



export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const getLinkClass = (path: string, mobile: boolean = false) => {
    const isActive = pathname === path || (path !== "/dashboard" && pathname.startsWith(`${path}/`));
    if (mobile) {
      const baseClass = "flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all font-medium text-sm";
      return isActive
        ? `${baseClass} bg-[#1a1a1a] text-white border border-[#333]`
        : `${baseClass} text-zinc-400 hover:text-white hover:bg-[#111] border border-transparent`;
    } else {
      const baseClass = `flex items-center justify-between py-3 rounded-xl cursor-pointer transition-all duration-300 font-medium text-sm overflow-hidden ${isCollapsed ? 'px-[30px]' : 'px-4'}`;
      return isActive
        ? `${baseClass} bg-[#1a1a1a] text-white border border-[#333] hover:border-white/20`
        : `${baseClass} text-zinc-400 hover:text-white hover:bg-[#111] border border-transparent`;
    }
  };

  const navLinks = [
    { path: "/dashboard", label: "Accueil", icon: Home },
    { path: "/upload", label: "Uploader un son", icon: UploadCloud },
    { path: "/library", label: "Bibliothèque", icon: Library },
    { path: "/playlists", label: "Playlists", icon: ListMusic },
    { path: "/fanlink", label: "Fan Link", icon: Link2, badge: "Nouveau" }
  ];

  const handleLinkClick = () => {
    if (isMobileMenuOpen) setIsMobileMenuOpen(false);
    if (isUserMenuOpen) setIsUserMenuOpen(false);
  };

  const renderNavLinks = (isMobile: boolean) => (
    <div className={`space-y-2 ${!isMobile && isCollapsed ? '' : ''}`}>
      {navLinks.map((link) => {
        const Icon = link.icon;
        return (
          <Link key={link.path} href={link.path} className={getLinkClass(link.path, isMobile)} onClick={handleLinkClick} title={link.label}>
            <div className="flex items-center gap-3">
              <Icon size={20} className="shrink-0" />
              <span className={!isMobile ? `transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap ${isCollapsed ? 'opacity-0 max-w-0' : 'opacity-100 max-w-[200px]'}` : ''}>
                {link.label}
              </span>
            </div>
            {link.badge && (
              <span className={!isMobile ? `transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap ${isCollapsed ? 'opacity-0 max-w-0 border-transparent px-0' : 'opacity-100 max-w-[100px] border-green-500/30 px-2'} text-xs bg-green-500/20 text-green-400 border font-bold py-0.5 rounded-full` : 'text-xs bg-green-500/20 text-green-400 border border-green-500/30 font-bold px-2 py-0.5 rounded-full'}>
                {link.badge}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );

  const renderSidebarFooter = () => (
    <>
      <div className={`mt-auto transition-all duration-300 ease-in-out overflow-hidden ${isCollapsed ? 'opacity-0 max-h-0 pointer-events-none' : 'opacity-100 max-h-24 px-4'}`}>
        <Link href="/contact?type=bug" onClick={handleLinkClick} className="w-full group flex items-center justify-center gap-2 rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm font-medium text-yellow-300 transition-colors hover:bg-yellow-500/20 hover:border-yellow-500/50" title="Signaler un bug">
          <Bug size={16} className="shrink-0" />
          <span className="whitespace-nowrap">Signaler un bug</span>
        </Link>
      </div>

      {user && (
        <div className={`relative transition-all duration-300 ease-in-out ${isCollapsed ? 'opacity-0 max-h-0 pointer-events-none py-0 px-4 overflow-hidden' : 'opacity-100 max-h-32 px-4 py-4 overflow-visible'}`}>
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className={`w-full flex items-center justify-between p-2 rounded-xl transition-colors cursor-pointer border gap-3 ${isUserMenuOpen ? 'bg-[#1a1a1a]' : 'hover:bg-[#111]'}`}
          >
            <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
              <User size={16} className="text-zinc-400" />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <div className="text-sm font-semibold text-white truncate">{user?.displayName}</div>
              <div className="text-xs text-zinc-400 truncate">{user?.email}</div>
            </div>
            <ChevronsUpDown size={16} className="text-zinc-500 shrink-0" />
          </button>

          {isUserMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsUserMenuOpen(false)}></div>
              <div className="absolute bottom-full mb-2 bg-[#111] border border-[#333] rounded-xl shadow-2xl z-50 overflow-hidden py-1 left-4 right-4 md:left-0 md:right-auto md:w-full">
                <Link href="/account" onClick={handleLinkClick} className="w-full px-4 py-2.5 text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
                  <User size={16} /> <span>Mon compte</span>
                </Link>
                <Link href="/subscription" onClick={handleLinkClick} className="w-full px-4 py-2.5 text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
                  <CreditCard size={16} /> <span>Abonnement</span>
                </Link>
                <Link href="/storage" onClick={handleLinkClick} className="w-full px-4 py-2.5 text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
                  <HardDrive size={16} /> <span>Stockage</span>
                </Link>
                <Link href="/contact" onClick={handleLinkClick} className="w-full px-4 py-2.5 text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
                  <Mail size={16} /> <span>Contact</span>
                </Link>
                <div className="h-px bg-[#222] my-1"></div>
                <button onClick={() => { logout(); handleLinkClick(); }} className="w-full px-4 py-2.5 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2 transition-colors cursor-pointer">
                  <LogOut size={16} /> <span>Se déconnecter</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isCollapsed ? 'opacity-0 max-h-0 pointer-events-none pb-0 pt-0' : 'opacity-100 max-h-12 pb-4 pt-2'}`}>
        <div className="text-xs text-zinc-700 font-mono text-center whitespace-nowrap">
          v1.2 | <Link href="/legal" onClick={handleLinkClick} className="hover:text-zinc-300 transition-colors">Mentions légales</Link>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* MOBILE HEADER */}
      <header className="md:hidden flex items-center justify-between p-4 bg-black/50 backdrop-blur-lg fixed top-0 left-0 right-0 z-40">
        <Link href="/dashboard" className="flex items-end gap-1.5 overflow-hidden">
          <div className="relative w-24 h-12 shrink-0">
            <Image src="/logo.png" alt="Rawdio Logo" fill sizes="96px" className="object-contain" />
          </div>
        </Link>
        <button onClick={() => setIsMobileMenuOpen(true)} className="text-white p-2">
          <Menu size={24} />
        </button>
      </header>

      {/* MOBILE SIDEBAR (SHEET) */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetContent showCloseButton={false} side="left" className="w-72 p-0 bg-black/80 backdrop-blur-xl border-r border-zinc-800 text-white flex flex-col">
          <SheetClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary">
            <PanelLeftClose className="h-5 w-5" />
            <span className="sr-only">Fermer</span>
          </SheetClose>
          <SheetTitle className="sr-only">Menu de navigation Rawdio</SheetTitle>

          <div className="flex flex-col h-full">
            <div className="h-32 flex items-center justify-center shrink-0">
              <div className="relative w-40 h-20">
                <Image src="/logo.png" alt="Rawdio Logo" fill sizes="160px" className="object-contain" />
              </div>
            </div>
            <nav className="p-4 flex-1 overflow-y-auto flex flex-col gap-4">
              {renderNavLinks(true)}
            </nav>
            {renderSidebarFooter()}
          </div>
        </SheetContent>
      </Sheet>

      {/* DESKTOP SIDEBAR */}
      <aside className={`relative bg-[#050505] border-r border-[#222] flex flex-col z-20 shrink-0 hidden md:flex h-full transition-all duration-300 ${isCollapsed ? 'w-24' : 'w-72'}`}>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-2 translate-x-full top-8 text-zinc-400 hover:text-white transition-colors p-2 rounded-full bg-[#111] border border-[#333] hover:bg-[#222] z-50 flex items-center justify-center cursor-pointer shadow-lg"
          title={isCollapsed ? "Ouvrir la barre latérale" : "Fermer la barre latérale"}
        >
          {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>

        <div className="h-32 flex items-center justify-center border-b border-transparent w-full">
          {!isCollapsed && (
            <div className="relative w-40 h-20 shrink-0">
              <Image src="/logo.png" alt="Rawdio Logo" fill sizes="160px" priority className="object-contain" />
            </div>
          )}
          {isCollapsed && (
            <div className="relative w-20 h-12 shrink-0">
              <Image src="/logo.png" alt="Rawdio Logo" fill sizes="80px" priority className="object-contain" />
            </div>
          )}
        </div>

        <nav className={`p-4 flex-1 overflow-y-auto ${isCollapsed ? 'px-2' : ''}`}>
          {renderNavLinks(false)}
        </nav>

        {renderSidebarFooter()}
      </aside>
    </>
  );
}
