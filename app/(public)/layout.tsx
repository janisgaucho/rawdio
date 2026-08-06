"use client"; // Ce layout utilise des hooks client (useAuthModal)

import React from 'react';
import Footer from '@/components/Footer';
import PublicHeader from '@/components/PublicHeader';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-100 font-sans selection:bg-zinc-800 selection:text-white">
      <PublicHeader />
      {children}

      {/* Le Footer commun reste ici */}
      <Footer />
    </div>
  );
}
