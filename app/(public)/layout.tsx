"use client"; // Ce layout utilise des hooks client (useAuthModal)

import React from 'react';
import Footer from '@/components/Footer';
import PublicHeader from '@/components/PublicHeader';
import { usePathname } from 'next/navigation';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublicSharePage = pathname?.startsWith('/p/');

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-100 font-sans selection:bg-zinc-800 selection:text-white flex flex-col">
      {!isPublicSharePage && <PublicHeader />}
      <div className="flex-1">
        {children}
      </div>
      {!isPublicSharePage && <Footer />}
    </div>
  );
}
