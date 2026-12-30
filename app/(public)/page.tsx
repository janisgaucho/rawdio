"use client"; // La page utilise le hook useAuthModal via le composant LandingPage
 
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link'; // Gardé pour les liens futurs
import Image from 'next/image';
import { useAuthModal } from '@/components/auth/AuthModal';
import { useAuth } from '@/components/auth/AuthContext';
import { Music, Cloud, Sparkles, ArrowRight, Shield, MessageSquare, GitBranch, AudioLines, LibraryBig, Link2 } from 'lucide-react';
import AnimatedSection from '@/components/AnimatedSection';
 
export default function HomePage() {
  const { openModal } = useAuthModal();
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Si l'utilisateur est connecté et que le chargement de l'état d'auth est terminé, on redirige.
    if (!loading && user) {
      router.push('/dashboard'); // Redirige vers la page principale de l'application (le dashboard)
    }
  }, [user, loading, router]);
 
  // Pendant que l'on vérifie l'état de connexion, ou si l'utilisateur est connecté (avant redirection),
  // on peut afficher un loader ou une page vide pour éviter un flash de contenu.
  if (loading || user) {
    return <div className="min-h-screen bg-[#0a0a0c]" />; // Ou un composant de chargement
  }
  return (
    <>
      <main className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col items-center justify-center text-center max-w-3xl mx-auto w-full min-h-[calc(100vh-100px)]">
          <AnimatedSection>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/80 border border-zinc-800 text-xs text-zinc-400 mb-6 backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Version bêta. Vos retours sont les bienvenus.
          </div>
        </AnimatedSection>
        
        <AnimatedSection delay={100}>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white mb-6 leading-[1.1]">
            Le partage de musique, <br/>
            <span className="text-transparent bg-clip-text bg-linear-to-r from-zinc-200 via-zinc-400 to-zinc-500">
              à l'état brut.
            </span>
          </h1>
        </AnimatedSection>
        
        <AnimatedSection delay={200}>
          <p className="text-zinc-400 text-lg md:text-xl mb-10 max-w-2xl leading-relaxed">
            L'espace de travail haute fidélité de l'industrie musicale. Hébergez vos bounces sans perte, centralisez les retours sur vos mix, et connectez beatmakers, artistes et équipes de label autour du vrai son.
          </p>
        </AnimatedSection>
        
        <AnimatedSection delay={300}>
          <button 
            onClick={openModal}
            className="group inline-flex items-center gap-2 px-6 py-3 bg-white hover:bg-zinc-200 text-black font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-white/5 text-base cursor-pointer"
          >
            Commencer l'expérience
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </AnimatedSection>
      </div>

      {/* Grille de fonctionnalités (Style Bento Grid) */}
      <AnimatedSection className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        
        {/* Nouveauté: Fan Link */}
        <div className="md:col-span-3 p-8 md:p-10 rounded-3xl bg-linear-to-br from-zinc-900/80 to-zinc-900/30 border border-emerald-900/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 hover:border-emerald-800/50 transition-colors relative overflow-hidden group shadow-[0_0_40px_-15px_rgba(16,185,129,0.1)]">
          {/* Effet lumineux en arrière plan */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[100px] -mr-48 -mt-48 transition-transform duration-700 group-hover:scale-110 pointer-events-none"></div>
          
          <div className="flex-1 z-10 relative">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-400 mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Nouvelle fonctionnalité
            </div>
            
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 shadow-inner">
                <Link2 className="w-7 h-7" />
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Fan Link</h3>
            </div>
            
            <p className="text-zinc-400 text-base md:text-lg leading-relaxed max-w-2xl">
              Centralisez tous vos liens de streaming sur une seule page élégante. Partagez votre musique avec votre communauté de la manière la plus professionnelle qui soit.
            </p>
          </div>
          
          <div className="w-full md:w-auto z-10 flex shrink-0 mt-2 md:mt-0">
             <button 
              onClick={openModal}
              className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/20 w-full md:w-auto cursor-pointer"
             >
              Créer mon Fan Link
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
             </button>
          </div>
        </div>

        {/* Carte 1: Streaming non compressé */}
        <div className="md:col-span-2 p-8 rounded-2xl bg-zinc-900/30 border border-zinc-900 flex flex-col justify-between min-h-60 hover:border-zinc-800 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white">
            <Music className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Streaming sans perte</h3>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-md">
              Écoutez vos exports WAV ou MP3 directement dans leur qualité d'origine. Aucun algorithme destructeur ne vient altérer vos mixages ou vos dynamiques.
            </p>
          </div>
        </div>

        {/* Carte 2: Infrastructure R2 */}
        <div className="p-8 rounded-2xl bg-zinc-900/30 border border-zinc-900 flex flex-col justify-between min-h-60 hover:border-zinc-800 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white">
            <Cloud className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Cloud haute vitesse</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Uploadez vos dossiers de stems massifs et vos masters 24-bit en quelques secondes.
            </p>
          </div>
        </div>

        {/* Carte 3: Analyse audio automatique */}
        <div className="p-8 rounded-2xl bg-zinc-900/30 border border-zinc-900 flex flex-col justify-between min-h-60 hover:border-zinc-800 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Analyse audio automatique</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Détectez automatiquement le BPM, la durée et la tonalité de vos morceaux dès l&apos;import.
            </p>
          </div>
        </div>

        {/* Carte 4: Stockage Privé */}
        <div className="md:col-span-2 p-8 rounded-2xl bg-zinc-900/30 border border-zinc-900 flex flex-col justify-between min-h-60 hover:border-zinc-800 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Sécurité et confidentialité</h3>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-md">
              Protégez le fruit de vos sessions. Chaque utilisateur dispose d'un espace fermé et sécurisé. Sécurisez vos masters et choisissez précisément qui peut écouter ou télécharger vos projets.
            </p>
          </div>
        </div>

      </AnimatedSection>

      {/* Titre de transition */}
        <AnimatedSection className="mt-32 mb-16 flex flex-col items-center text-center max-w-3xl mx-auto px-6">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Ne partagez plus vos maquettes. <br className="hidden md:block"/>
            <span className="text-zinc-500">Collaborez dessus.</span>
          </h2>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Découvrez un espace de travail pensé pour accélérer vos validations et fluidifier les échanges entre le studio, les artistes et le label.
          </p>
        </AnimatedSection>

      {/* Section Showcase */}
      <div className="max-w-5xl mx-auto px-6 py-16 md:py-24 space-y-24">
        {/* Bloc 1: Lecteur & Commentaires */}
        <AnimatedSection className="grid md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 mb-4">
              <MessageSquare className="w-3 h-3 text-blue-400" />
              Collaboration
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Feedback précis et horodaté</h2>
            <p className="text-zinc-400 leading-relaxed">
              Visualisez chaque détail de votre piste avec notre lecteur d'onde minimaliste. Laissez des commentaires horodatés pour un feedback ciblé et efficace, directement sur la timeline.
            </p>
          </div>
          <div className="bg-zinc-900/50 border border-zinc-800 backdrop-blur-md rounded-2xl aspect-video overflow-hidden shadow-lg">
            <Image
              src="/showcase/versions.png"
              alt="Capture d'écran du lecteur audio de Rawdio"
              width={1280}
              height={720}
              style={{ objectFit: 'cover' }}
            />
          </div>
        </AnimatedSection>

        {/* Bloc 2: Versioning */}
        <AnimatedSection className="grid md:grid-cols-2 gap-12 items-center" delay={150}>
          <div className="bg-zinc-900/50 border border-zinc-800 backdrop-blur-md rounded-2xl aspect-video overflow-hidden shadow-lg md:order-first order-last">
            <Image
              src="/showcase/lecteur.png"
              alt="Capture d'écran du système de gestion de versions de Rawdio"
              width={1280}
              height={720}
              style={{ objectFit: 'cover' }}
            />
          </div>
          <div className="text-center md:text-left md:order-last order-first">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 mb-4">
              <AudioLines className="w-3 h-3 text-purple-400" />
              Qualité du son
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Lecteur haute fidélité</h2>
            <p className="text-zinc-400 leading-relaxed">
              Écoutez vos productions dans leur définition originale. Le lecteur Rawdio est conçu pour restituer chaque détail de votre mix.
            </p>
          </div>
        </AnimatedSection>

        <AnimatedSection className="grid md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 mb-4">
              <LibraryBig className="w-3 h-3 text-blue-400" />
              Hub musical
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Votre centre de contrôle</h2>
            <p className="text-zinc-400 leading-relaxed">
              Un menu intuitif pour naviguer entre vos productions et les espaces de collaboration.
            </p>
          </div>
          <div className="bg-zinc-900/50 border border-zinc-800 backdrop-blur-md rounded-2xl aspect-video overflow-hidden shadow-lg">
            <Image
              src="/showcase/menu.png"
              alt="Capture d'écran du lecteur audio de Rawdio"
              width={1280}
              height={720}
              style={{ objectFit: 'cover' }}
            />
          </div>
        </AnimatedSection>

        {/* Bloc 4: Fan Link (Nouveau) */}
        <AnimatedSection className="grid md:grid-cols-2 gap-12 items-center" delay={150}>
          <div className="bg-zinc-900/50 border border-emerald-900/30 backdrop-blur-md rounded-2xl aspect-video overflow-hidden shadow-[0_0_30px_-15px_rgba(16,185,129,0.2)] md:order-first order-last relative flex items-center justify-center p-2">
            {/* Placeholder Content */}
            <div className="w-full h-full bg-zinc-900/80 flex flex-col items-center justify-center text-zinc-500 border border-dashed border-zinc-700/50 rounded-xl">
              <Link2 className="w-10 h-10 mb-3 opacity-50" />
              <p className="text-sm font-medium">Placeholder Image Fan Link</p>
              <p className="text-xs opacity-60 mt-1">1280 x 720</p>
            </div>

            {/* <Image
              src="/showcase/votre-image-fanlink.png"
              alt="Capture d'écran de la fonctionnalité Fan Link"
              width={1280}
              height={720}
              style={{ objectFit: 'cover' }}
              className="absolute inset-0 w-full h-full object-cover z-10"
            /> */}
          </div>
          <div className="text-center md:text-left md:order-last order-first">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 mb-4">
              <Link2 className="w-3 h-3 text-emerald-400" />
              Promotion
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Votre musique, un seul lien</h2>
            <p className="text-zinc-400 leading-relaxed">
              Créez des pages de destination immersives pour vos sorties. Regroupez vos liens Spotify, Apple Music, YouTube et réseaux sociaux sur une interface élégante, prête à être partagée avec vos fans.
            </p>
          </div>
        </AnimatedSection>
      </div>

      {/* Section 4: Call to Action Final */}
      <AnimatedSection className="text-center py-24">
        <LibraryBig className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
        <h2 className="text-4xl font-bold text-white mb-4">Votre bibliothèque sonore, unifiée.</h2>
        <p className="text-zinc-400 max-w-2xl mx-auto mb-8">Prêt à transformer votre workflow ? Centralisez, partagez et collaborez sur vos projets musicaux comme jamais auparavant.</p>
        <button onClick={openModal} className="group inline-flex items-center gap-2 px-6 py-3 bg-white hover:bg-zinc-200 text-black font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-white/5 text-base cursor-pointer">Rejoindre la bêta <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></button>
      </AnimatedSection>
    </main>
    </>
  );
}
