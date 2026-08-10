"use client"; // Ce layout utilise des hooks client (useAuthModal)

import React from 'react';
import Footer from '@/components/Footer';
import PublicHeader from '@/components/PublicHeader';
import { useAuth } from '@/components/auth/AuthContext';
import AppLayout from '../(main)/layout';
import { usePathname } from 'next/navigation';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const isPublicSharePage = pathname?.startsWith('/p/');

  if (loading && isPublicSharePage) {
    return <div className="min-h-screen bg-[#0a0a0c]" />;
  }

  if (user && isPublicSharePage) {
    return <AppLayout>{children}</AppLayout>;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-100 font-sans selection:bg-zinc-800 selection:text-white flex flex-col">
      <PublicHeader />
      <div className="flex-1">
        {children}
      </div>
      <Footer />
    </div>
  );
}
