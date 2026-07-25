import LegalContent from '@/components/legal/LegalContent';
 
export default function LegalPage() {
  return (
    // Ce conteneur sera inséré dans le layout principal (AppLayout).
    // Il s'affichera soit dans la page publique, soit dans la zone de contenu de l'app.
    <div className="max-w-3xl mx-auto px-6 py-12 md:py-16">
        <LegalContent />
    </div>
  );
}