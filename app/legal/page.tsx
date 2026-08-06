import LegalContent from '@/components/legal/LegalContent';
import LayoutSwitcher from '@/app/LayoutSwitcher';
import React from 'react';

export default function LegalPage() {
  // Cette page utilise le LayoutSwitcher pour afficher dynamiquement :
  // - Le layout "main" (avec sidebar, header, et player) si l'utilisateur est connecté.
  // - Le layout "public" (avec footer commun) si l'utilisateur est déconnecté.
  return (
    <LayoutSwitcher>
      <LegalContent />
    </LayoutSwitcher>
  );
}
