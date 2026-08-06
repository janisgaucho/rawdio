"use client";

import React from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import AppLayout from './(main)/layout'; // Assurez-vous que le chemin est correct
import PublicLayout from './(public)/layout'; // Assurez-vous que le chemin est correct

export default function LayoutSwitcher({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();

  // Pendant la vérification de l'authentification, on peut afficher un loader
  // ou un layout par défaut pour éviter les sauts d'interface.
  if (loading) {
    return <div className="min-h-screen bg-[#0a0a0c]" />; // Ou un spinner/skeleton
  }

  // Si l'utilisateur est connecté, on utilise le layout de l'application.
  if (user) {
    return <AppLayout>{children}</AppLayout>;
  }

  // Sinon, on utilise le layout public.
  return <PublicLayout>{children}</PublicLayout>;
}