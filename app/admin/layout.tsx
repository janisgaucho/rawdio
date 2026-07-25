import React from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // Ce layout est intentionnellement minimaliste.
  // En retournant directement les enfants sans les envelopper dans
  // le AppLayout ou l'AudioProvider, on s'assure que le header,
  // la sidebar et le lecteur audio ne seront PAS rendus pour
  // aucune page de la section /admin.
  return (
    <>{children}</>
  );
}