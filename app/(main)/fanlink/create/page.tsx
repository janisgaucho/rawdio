"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation"; // Correction de l'import
import { Music, Link2, Sparkles, Check, AlertCircle, Loader2, Plus, Trash2, ChevronDown } from "lucide-react";
import { SiSpotify, SiApplemusic, SiDeezer } from "react-icons/si";
import { useAuth } from "@/components/auth/AuthContext";
import { auth, db } from "@/lib/firebase"; // Correction: import de 'auth'
import { doc, setDoc, updateDoc, serverTimestamp, getDoc } from "firebase/firestore";

// On utilise un composant interne pour pouvoir utiliser useSearchParams sereinement avec Suspense
function FanlinkCreateForm() {
  // Liste des plateformes supplémentaires disponibles
  const AVAILABLE_PLATFORMS = [
    { key: "youtube", name: "YouTube" },
    { key: "soundcloud", name: "SoundCloud" },
    { key: "tidal", name: "Tidal" },
    { key: "amazonMusic", name: "Amazon Music" },
    { key: "audiomack", name: "Audiomack" },
    { key: "bandcamp", name: "Bandcamp" },
  ];
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth(); // On récupère l'utilisateur connecté


  // Récupération des données du scraper transmises par la modale
  const initialUrl = searchParams.get("url") || "";
  const initialTitle = searchParams.get("title") || "";
  const initialImage = searchParams.get("image") || "";
  const editSlug = searchParams.get("edit"); // Nouveau: on récupère le slug à éditer

  // LOGS DE DEBUG: Vérifier les données reçues dans l'URL
  console.log("--- FANLINK CREATE DEBUG ---");
  console.log("URL initiale reçue:", initialUrl);
  console.log("Image URL reçue:", initialImage);

  // États du formulaire
  const [title, setTitle] = useState(initialTitle);
  const [slug, setSlug] = useState("");
  const [coverUrl, setCoverUrl] = useState(initialImage);

  // Liens des plateformes
  const [spotifyUrl, setSpotifyUrl] = useState("");
  const [appleMusicUrl, setAppleMusicUrl] = useState("");
  const [deezerUrl, setDeezerUrl] = useState("");

  // Nouvel état pour les liens supplémentaires
  const [additionalLinks, setAdditionalLinks] = useState<{ platform: string, url: string }[]>([]);

  // État pour gérer l'ouverture du dropdown personnalisé
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);

  const [isEditMode, setIsEditMode] = useState(!!editSlug);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-génération du slug à partir du titre
  useEffect(() => {
    const generateUniqueSlug = async () => {
      if (initialTitle && !slug && !isEditMode) {
        const baseSlug = initialTitle
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "") // Enlève les accents
          .replace(/[^a-z0-9]+/g, "-") // Remplace tout ce qui n'est pas alphanumérique par des tirets
          .replace(/(^-|-$)+/g, ""); // Nettoie les tirets au début et à la fin

        let uniqueSlug = baseSlug;
        let counter = 1;
        while (true) {
          const snap = await getDoc(doc(db, "fanlinks", uniqueSlug));
          if (!snap.exists()) break;
          uniqueSlug = `${baseSlug}-${counter}`;
          counter++;
        }
        setSlug(uniqueSlug);
      }
    };
    generateUniqueSlug();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTitle, isEditMode]);

  // Pré-remplir la bonne plateforme en fonction du lien d'origine
  useEffect(() => {
    if (initialUrl.includes("spotify")) setSpotifyUrl(initialUrl);
    if (initialUrl.includes("apple")) setAppleMusicUrl(initialUrl);
    if (initialUrl.includes("deezer")) setDeezerUrl(initialUrl);
  }, [initialUrl]);

  // Nouveau: Pré-remplir le formulaire en mode édition
  useEffect(() => {
    if (editSlug) {
      setIsEditMode(true);
      const fetchFanlinkData = async () => {
        const docRef = doc(db, "fanlinks", editSlug);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setTitle(data.title || "");
          setSlug(data.slug || "");
          setCoverUrl(data.coverUrl || "");

          // On sépare les liens principaux des liens additionnels
          const mainPlatforms = ["spotify", "apple", "deezer"];
          const additional: { platform: string, url: string }[] = [];

          setSpotifyUrl(data.links?.spotify || "");
          setAppleMusicUrl(data.links?.apple || "");
          setDeezerUrl(data.links?.deezer || "");

          if (data.links) {
            Object.keys(data.links).forEach(key => {
              if (!mainPlatforms.includes(key) && AVAILABLE_PLATFORMS.some(p => p.key === key)) {
                additional.push({ platform: key, url: data.links[key] });
              }
            });
          }
          setAdditionalLinks(additional);

        } else {
          setError("Impossible de trouver le Fanlink à éditer.");
        }
      };
      fetchFanlinkData();
    }
  }, [editSlug]);

  // Fonctions de gestion pour les liens additionnels
  const addLink = () => {
    setAdditionalLinks([...additionalLinks, { platform: '', url: '' }]);
  };

  const updateLink = (index: number, field: 'platform' | 'url', value: string) => {
    const newLinks = [...additionalLinks];
    newLinks[index][field] = value;
    setAdditionalLinks(newLinks);
  };

  const removeLink = (index: number) => {
    const newLinks = additionalLinks.filter((_, i) => i !== index);
    setAdditionalLinks(newLinks);
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (!slug) {
      setError("Le slug est obligatoire pour générer l'adresse de ta page.");
      setIsSubmitting(false);
      return;
    }

    if (!auth.currentUser) {
      setError("Action refusée : Tu dois être connecté avec ton compte administrateur.");
      setIsSubmitting(false);
      return;
    }

    try {
      // Vérification de l'existence du slug en mode création
      if (!isEditMode) {
        const slugSnap = await getDoc(doc(db, "fanlinks", slug));
        if (slugSnap.exists()) {
          setError("Ce lien personnalisé (slug) est déjà utilisé. Modifiez-le pour qu'il soit unique.");
          setIsSubmitting(false);
          return;
        }
      }
      // 1. On prépare exactement l'objet de données
      const links: { [key: string]: string } = {
        spotify: spotifyUrl,
        apple: appleMusicUrl,
        deezer: deezerUrl,
      };

      // Fusion des liens additionnels
      additionalLinks.forEach(link => {
        if (link.platform && link.url) {
          links[link.platform] = link.url;
        }
      });

      // 2. On envoie
      if (isEditMode) {
        // En édition, on met uniquement à jour les champs modifiables pour préserver views, createdAt et status
        await updateDoc(doc(db, "fanlinks", slug), {
          title,
          coverUrl,
          links,
        });
      } else {
        const fanlinkData = {
          title: title,
          slug: slug,
          coverUrl: coverUrl,
          links: links,
          // C'est CE CHAMP exact qui débloque la sécurité Firestore
          userId: auth.currentUser.uid,
          createdAt: serverTimestamp(),
          views: 0, // On initialise les vues à 0
          status: 'live', // On définit le statut par défaut
        };

        console.log("Données prêtes pour Firestore :", fanlinkData);
        await setDoc(doc(db, "fanlinks", slug), fanlinkData);
      }

      // 3. Redirection
      router.push("/fanlink");

    } catch (err: any) {
      console.error("Erreur Firestore détaillée :", err);
      setError(err.message || "Erreur de permissions. Vérifie tes règles Firestore.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto w-full px-4 py-6 md:px-8 md:py-8 text-white">
      <div className="flex items-center gap-3 mb-8">
        <Sparkles className="w-8 h-8 text-indigo-400 animate-pulse" />
        <h1 className="text-3xl font-bold">{isEditMode ? "Éditer le Fanlink" : "Configure ton Fanlink"}</h1>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-3 mb-6 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Colonne Gauche : Aperçu de la Cover */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl flex flex-col items-center text-center">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">Aperçu Visuel</span>
            <div className="relative w-48 h-48 bg-zinc-800 rounded-xl overflow-hidden flex items-center justify-center shadow-2xl border border-zinc-700/50 group">
              {coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={coverUrl} alt="Cover Preview" className="w-full h-full object-cover" />
              ) : (
                <Music className="w-16 h-16 text-zinc-600" />
              )}
            </div>
          </div>
        </div>

        {/* Colonne Droite : Infos & Liens */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl space-y-4">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">Général</span>

            <div>
              <label className="text-sm font-medium text-zinc-300 block mb-2">Titre de la release</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-zinc-700 transition"
                placeholder="Ex: Mon Super Single (feat. Guest)"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-zinc-300 block mb-2">Lien personnalisé (Slug)</label>
              <div className="flex rounded-xl overflow-hidden border border-zinc-800 focus-within:border-zinc-700 transition">
                <span className="bg-zinc-950 text-zinc-500 px-4 py-3 text-sm select-none border-r border-zinc-800/50">
                  rawdio.fr/
                </span>
                <input
                  type="text"
                  required
                  value={slug}
                  disabled={isEditMode} // On empêche la modification du slug en mode édition
                  onChange={(e) => setSlug(e.target.value.replace(/[^a-zA-Z0-9-]/g, "").toLowerCase())}
                  className="w-full bg-zinc-950 px-4 py-3 text-sm focus:outline-none"
                  placeholder="mon-single"
                />
              </div>
              <span className="text-xs text-zinc-500 mt-1.5 block">Lettres, chiffres et tirets uniquement.</span>
            </div>
          </div>

          {/* Liens de plateformes */}
          <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl space-y-4">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">Liens de streaming</span>

            {/* Spotify */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                <SiSpotify className="text-[#1DB954]" size={16} /> Spotify
              </label>
              <div className="relative">
                <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  value={spotifyUrl}
                  onChange={(e) => setSpotifyUrl(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-zinc-700 transition placeholder-zinc-600"
                  placeholder="https://open.spotify.com/track/..."
                />
              </div>
            </div>

            {/* Apple Music */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                <SiApplemusic className="text-[#FC3C44]" size={16} /> Apple Music
              </label>
              <div className="relative">
                <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  value={appleMusicUrl}
                  onChange={(e) => setAppleMusicUrl(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-zinc-700 transition placeholder-zinc-600"
                  placeholder="https://music.apple.com/..."
                />
              </div>
            </div>

            {/* Deezer */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                <SiDeezer className="text-[#EF5466]" size={16} /> Deezer
              </label>
              <div className="relative">
                <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  value={deezerUrl}
                  onChange={(e) => setDeezerUrl(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-zinc-700 transition placeholder-zinc-600"
                  placeholder="https://www.deezer.com/..."
                />
              </div>
            </div>

            {/* Rendu de la liste des liens additionnels */}
            <div className="space-y-3 pt-2">
              {additionalLinks.map((link, index) => (
                <div key={index} className="flex items-center gap-2 animate-in fade-in-0 slide-in-from-bottom-2 duration-300 relative">
                  {/* Custom Dropdown */}
                  <div className="w-48">
                    <button
                      type="button"
                      onClick={() => setOpenDropdownIndex(openDropdownIndex === index ? null : index)}
                      className="w-full h-12 bg-zinc-950 border border-zinc-800 text-white flex justify-between items-center px-3 rounded-xl text-sm cursor-pointer"
                    >
                      <span>{AVAILABLE_PLATFORMS.find(p => p.key === link.platform)?.name || 'Choisir...'}</span>
                      <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform ${openDropdownIndex === index ? 'rotate-180' : ''}`} />
                    </button>
                    {openDropdownIndex === index && (
                      <div className="absolute top-full mt-1 w-48 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl p-1 z-50">
                        {AVAILABLE_PLATFORMS.map(p => (
                          <button
                            key={p.key}
                            type="button"
                            onClick={() => {
                              updateLink(index, 'platform', p.key);
                              setOpenDropdownIndex(null);
                            }}
                            className="w-full text-left px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors cursor-pointer"
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <input
                    type="text"
                    value={link.url}
                    onChange={(e) => updateLink(index, 'url', e.target.value)}
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 h-12 text-sm focus:outline-none focus:border-zinc-700 transition placeholder-zinc-600"
                    placeholder="https://..."
                  />
                  <button
                    type="button"
                    onClick={() => removeLink(index)}
                    className="h-12 px-3 text-red-500/60 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={addLink} className="text-sm text-zinc-400 hover:text-white flex items-center gap-2 mt-4 transition-colors cursor-pointer">
              <Plus className="w-4 h-4" />
              Ajouter un lien
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-white text-black font-semibold py-4 rounded-xl hover:bg-zinc-200 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Création en cours...
              </>
            ) : (
              <>
                <Check className="w-5 h-5" />
                {isEditMode ? "Enregistrer les modifications" : "Générer mon Fanlink"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

// Next.js requiert Suspense pour utiliser useSearchParams() côté client statique
export default function FanlinkCreatePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-zinc-500">Chargement de la configuration...</div>}>
      <FanlinkCreateForm />
    </Suspense>
  );
}