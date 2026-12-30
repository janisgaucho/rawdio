"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAudio, Track, TrackVersion } from "@/components/audio/AudioContext";
import { Play, Pause, Calendar, Music, Disc, Mic2, Sliders, Activity, Edit2, Edit3, Trash2, History, Upload, Loader2, MessageSquare, Send, Check, X, AlignLeft, Clock, User, UsersRound, Wand2, ChevronDown, FileAudio, HardDrive, Sparkles, Globe, Copy, ListPlus } from "lucide-react";
import { doc, onSnapshot, updateDoc, collection, query, where, getDocs, limit, getDoc, setDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { getAuth, onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { db } from "@/lib/firebase";
import { detectBpmFromFile } from "@/lib/audioAnalysis";

export default function TrackPage() {
    const { id } = useParams();
    const router = useRouter();
    const { playTrack, currentTrack, isPlaying, deleteTrack, editTrack, uploadVersion, isUploading, restoreVersion, openAddToPlaylistModal } = useAudio();
    const [track, setTrack] = useState<Track | null>(null);
    const [loading, setLoading] = useState(true);
    const [expandedVersionId, setExpandedVersionId] = useState<string | null>(null);
    const [newComment, setNewComment] = useState("");
    const [newCommentTimestamp, setNewCommentTimestamp] = useState("");
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
    const [editedCommentText, setEditedCommentText] = useState("");
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isPublicShareOpen, setIsPublicShareOpen] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const [shareEmail, setShareEmail] = useState("");
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [isDetectingBpm, setIsDetectingBpm] = useState(false);
    const [owner, setOwner] = useState<any>(null);

    // Refs pour la recherche (Debounce & Race conditions)
    const searchTimeout = useRef<any>(null);
    const lastSearchTerm = useRef("");

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!id) return;

        if (!isAuthReady) return;

        if (!user) {
            setTrack(null);
            setLoading(false);
            return;
        }

        const docRef = doc(db, "tracks", id as string);
        const unsubscribe = onSnapshot(docRef,
            (docSnap) => {
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    console.log("[TrackPage] Données Firestore reçues:", data);
                    // Formatage de la date
                    let dateDisplay = "Date inconnue";
                    if (data.createdAt?.seconds) {
                        const dateObj = new Date(data.createdAt.seconds * 1000);
                        dateDisplay = dateObj.toLocaleDateString("fr-FR", { day: 'numeric', month: 'long', year: 'numeric' });
                    }
                    setTrack({ id: docSnap.id, ...data, date: dateDisplay } as Track);
                } else {
                    setTrack(null);
                }
                setLoading(false);
            }, (error) => {
                // Gère les erreurs, notamment les problèmes de permissions après une déconnexion.
                console.error("Erreur d'accès aux données:", error);
                setTrack(null);
                setLoading(false);
            });

        return () => unsubscribe();
    }, [id, user, isAuthReady]);

    useEffect(() => {
        if (track?.userId) {
            console.log("[TrackPage] Fetching owner for ID:", track.userId);
            getDoc(doc(db, "users", track.userId)).then(snap => {
                if (snap.exists()) {
                    const ownerData = snap.data();
                    setOwner(ownerData);
                } else {
                    console.error(`[TrackPage] Utilisateur introuvable pour l'ID: ${track.userId}`);
                }
            }).catch(error => {
                console.error("Erreur récupération owner:", error);
            });
        } else if (track) {
            console.log("[TrackPage] Pas de userId sur ce track:", track);
        }
    }, [track]);

    useEffect(() => {
        const auth = getAuth();
        const unsubscribe = onAuthStateChanged(auth, async (u) => {
            setUser(u);
            setIsAuthReady(true);
        });
        return () => unsubscribe();
    }, []);

    if (loading) return <div className="flex items-center justify-center h-screen text-white/50 animate-pulse">Chargement des données...</div>;
    if (!track) return <div className="flex items-center justify-center h-screen text-white/50">Morceau introuvable</div>;

    const handleDelete = async () => {
        if (track) {
            await deleteTrack(track.id, track.url);
            router.push('/');
        }
    };

    const handleVersionUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && track) {
            uploadVersion(track, e.target.files[0]);
        }
    };

    const handleDeleteVersion = async (versionId: string) => {
        if (!track || !user) return;

        const version = track.versions?.find(v => v.id === versionId);
        if (!version) return;

        if (track.userId !== user.uid && version.authorId !== user.uid) {
            alert("Vous n'avez pas l'autorisation de supprimer cette version.");
            return;
        }

        if (confirm(`Êtes-vous sûr de vouloir supprimer la version "${version.name}" ?`)) {
            try {
                const updatedVersions = track.versions?.filter(v => v.id !== versionId) || [];

                await updateDoc(doc(db, "tracks", track.id), {
                    versions: updatedVersions
                });
            } catch (error) {
                console.error("Erreur suppression version:", error);
                alert("Erreur lors de la suppression.");
            }
        }
    };

    const playVersion = (version: TrackVersion) => {
        // On crée un objet Track temporaire pour jouer cette version spécifique
        const versionTrack: Track = {
            ...track,
            url: version.url,
            duration: version.duration,
            title: `${track.title} (${version.name})`,
            bpm: version.bpm || track.bpm,
            key: version.key || track.key
        };
        playTrack(versionTrack);
    };

    const handlePostComment = async (versionId: string) => {
        if (!newComment.trim() || !track || !user) return;

        const commentData = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            text: newComment,
            timestamp: newCommentTimestamp,
            author: user.displayName || "Utilisateur",
            uid: user.uid,
            authorPhotoUrl: user.photoURL || null,
            createdAt: new Date().toLocaleDateString("fr-FR", { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
        };

        const updatedVersions = (track.versions || []).map(v => {
            if (v.id === versionId) {
                return {
                    ...v,
                    comments: [...(v.comments || []), commentData]
                };
            }
            return v;
        });

        try {
            await updateDoc(doc(db, "tracks", track.id), {
                versions: updatedVersions
            });
            setNewComment("");
            setNewCommentTimestamp("");
        } catch (error) {
            console.error("Erreur ajout commentaire:", error);
        }
    };

    const handleDeleteComment = async (versionId: string, commentId: string) => {
        if (!track) return;

        const updatedVersions = (track.versions || []).map(v => {
            if (v.id === versionId) {
                return {
                    ...v,
                    comments: v.comments?.filter((c: any) => c.id !== commentId) || []
                };
            }
            return v;
        });

        try {
            await updateDoc(doc(db, "tracks", track.id), {
                versions: updatedVersions
            });
        } catch (error) {
            console.error("Erreur suppression commentaire:", error);
        }
    };

    const handleEditComment = async (versionId: string, commentId: string) => {
        if (!track || !editedCommentText.trim()) return;

        const updatedVersions = (track.versions || []).map(v => {
            if (v.id === versionId) {
                return {
                    ...v,
                    comments: v.comments?.map((c: any) => {
                        if (c.id === commentId) {
                            return { ...c, text: editedCommentText };
                        }
                        return c;
                    }) || []
                };
            }
            return v;
        });

        try {
            await updateDoc(doc(db, "tracks", track.id), {
                versions: updatedVersions
            });
            setEditingCommentId(null);
            setEditedCommentText("");
        } catch (error) {
            console.error("Erreur édition commentaire:", error);
        }
    };

    const handleSearchUsers = (term: string) => {
        setShareEmail(term);
        setSelectedUser(null);
        lastSearchTerm.current = term;

        // Annuler la recherche précédente si elle n'a pas encore eu lieu
        if (searchTimeout.current) {
            clearTimeout(searchTimeout.current);
        }

        if (term.length === 0) {
            setSearchResults([]);
            setIsSearching(false);
            return;
        }

        setIsSearching(true);

        // Délai de 300ms avant de lancer la requête (Debounce)
        searchTimeout.current = setTimeout(async () => {
            try {
                const usersRef = collection(db, "users");
                const cleanTerm = term.trim(); // On nettoie les espaces
                const lowerTerm = cleanTerm.toLowerCase();
                const capTerm = cleanTerm.charAt(0).toUpperCase() + cleanTerm.slice(1);
                const upperTerm = cleanTerm.toUpperCase();

                console.log("Recherche Firestore pour :", cleanTerm);

                // On simplifie la recherche pour éviter les erreurs et les doublons
                const queries = [
                    // Recherche standard (Email et DisplayName)
                    query(usersRef, where('email', '>=', cleanTerm), where('email', '<=', cleanTerm + '\uf8ff'), limit(5)),
                    query(usersRef, where('displayName', '>=', cleanTerm), where('displayName', '<=', cleanTerm + '\uf8ff'), limit(5))
                ];

                // On utilise map + catch pour qu'une requête échouée (ex: index manquant) ne fasse pas planter toute la recherche
                const snapshots = await Promise.all(queries.map(q => getDocs(q).catch(e => {
                    console.warn("Une requête de recherche a échoué (ignorée):", e);
                    return { forEach: () => { } }; // Retourne un objet vide compatible pour éviter le crash
                })));

                // Si le terme a changé entre temps, on ignore ce résultat
                if (lastSearchTerm.current !== term) return;

                const usersMap = new Map();

                snapshots.forEach(snap => {
                    (snap as any).forEach((doc: any) => {
                        const data = doc.data();
                        // On autorise l'affichage de soi-même pour les tests
                        if (data.email) {
                            usersMap.set(doc.id, { id: doc.id, ...data });
                        }
                    });
                });

                const results = Array.from(usersMap.values());
                console.log("Utilisateurs trouvés :", results);
                setSearchResults(results);
            } catch (error) {
                console.error("Erreur recherche utilisateurs:", error);
            } finally {
                if (lastSearchTerm.current === term) {
                    setIsSearching(false);
                }
            }
        }, 300);
    };

    const handleShare = async () => {
        if (!track || !shareEmail.trim()) return;

        const emailToAdd = shareEmail.trim().toLowerCase();

        // Vérifie si déjà partagé
        if (track.sharedWith?.includes(emailToAdd)) {
            alert("Cet utilisateur collabore déjà sur ce morceau.");
            return;
        }

        // Vérifie si déjà en attente
        const isPending = (track as any).pendingCollaborators?.some((p: any) => p.email === emailToAdd);
        if (isPending) {
            alert("Une invitation a déjà été envoyée à cet utilisateur.");
            return;
        }

        try {
            // Générer un token unique
            const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

            // Envoyer l'email via Server Action
            const { sendCollaborationInvite } = await import("@/app/(main)/actions/sendEmail");
            const res = await sendCollaborationInvite(emailToAdd, track.id, track.title, user?.displayName || "Un utilisateur", token);

            if (!res.success) {
                alert("Erreur lors de l'envoi de l'email.");
                return;
            }

            // Ajouter aux invitations en attente
            await updateDoc(doc(db, "tracks", track.id), {
                pendingCollaborators: arrayUnion({ email: emailToAdd, token })
            });

            setShareEmail("");
            setSelectedUser(null);
            setSearchResults([]);
            alert("Invitation envoyée avec succès !");
        } catch (error) {
            console.error("Erreur lors du partage:", error);
            alert("Erreur lors de l'envoi de l'invitation");
        }
    };

    const handleRemoveShare = async (emailToRemove: string) => {
        if (!track) return;
        try {
            await updateDoc(doc(db, "tracks", track.id), {
                sharedWith: arrayRemove(emailToRemove)
            });
        } catch (error) {
            console.error("Erreur lors de la suppression du partage:", error);
        }
    };

    const handleCancelInvite = async (pendingObj: any) => {
        if (!track) return;
        try {
            await updateDoc(doc(db, "tracks", track.id), {
                pendingCollaborators: arrayRemove(pendingObj)
            });
        } catch (error) {
            console.error("Erreur lors de l'annulation de l'invitation:", error);
        }
    };

    const handleAutoDetectBpm = async () => {
        if (!track?.url) return;

        setIsDetectingBpm(true);
        try {
            // On récupère le fichier depuis l'URL
            const response = await fetch(track.url);
            const blob = await response.blob();
            const file = new File([blob], "temp.mp3", { type: blob.type });

            const detectedBpm = await detectBpmFromFile(file);

            if (detectedBpm) {
                await updateDoc(doc(db, "tracks", track.id), {
                    bpm: detectedBpm
                });
            } else {
                console.warn("BPM detection returned null. Check audio file volume or complexity.");
                alert("BPM non détecté. Le fichier est peut-être trop silencieux ou le rythme trop complexe.");
            }
        } catch (error: any) {
            console.error("Erreur détection BPM:", error);
            if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
                alert("Erreur d'accès au fichier audio. Vérifiez la configuration CORS de votre stockage (R2).");
            } else {
                alert("Erreur lors de la détection du BPM.");
            }
        } finally {
            setIsDetectingBpm(false);
        }
    };

    // Fonction pour réparer les anciens fichiers sans propriétaire
    const handleClaimTrack = async () => {
        if (!track || !user) return;
        if (confirm("Voulez-vous vous définir comme propriétaire de ce morceau ?")) {
            try {
                await updateDoc(doc(db, "tracks", track.id), {
                    userId: user.uid
                });
            } catch (error) {
                console.error("Erreur claim:", error);
                alert("Erreur lors de l'attribution.");
            }
        }
    };

    const isCurrentTrackPlaying = currentTrack?.id === track?.id && isPlaying;

    const handleCopyPublicLink = () => {
        if (!track) return;
        const publicUrl = `${window.location.origin}/p/${track.id}`;
        navigator.clipboard.writeText(publicUrl);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <div className="w-full p-8 text-white max-w-7xl mx-auto space-y-12">
            {/* Section En-tête : Cover à gauche, Titre/Artiste et Boutons à droite */}
            <div className="flex flex-col md:flex-row items-center md:items-end gap-8 bg-[#111] border border-white/5 p-8 rounded-3xl relative shadow-2xl">
                {/* Arrière-plan subtil avec dégradé et cover floutée si disponible */}
                <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
                    <div className="absolute inset-0 opacity-15 blur-3xl scale-125">
                        {track.coverUrl && <img src={track.coverUrl} alt="" className="w-full h-full object-cover" />}
                    </div>
                </div>

                {/* Cover du morceau */}
                <div className="w-64 h-64 shrink-0 rounded-2xl border border-white/10 flex items-center justify-center shadow-2xl relative group overflow-hidden z-10 bg-black">
                    {track.coverUrl ? (
                        <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-linear-to-br from-[#1a1a1a] to-black flex items-center justify-center relative">
                            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                            <Music size={64} className="text-white/10 group-hover:text-white/20 transition-colors duration-500" />
                        </div>
                    )}

                    {/* Overlay Play */}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-sm z-20">
                        <button
                            onClick={() => playTrack(track)}
                            className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-black hover:scale-105 transition-transform shadow-md cursor-pointer hover:bg-neutral-100 active:bg-neutral-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-black/40"
                        >
                            {isCurrentTrackPlaying ? (
                                <Pause size={24} fill="currentColor" />
                            ) : (
                                <Play size={24} fill="currentColor" className="ml-1" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Colonne de droite : Titre, Artiste & les 3 boutons en dessous */}
                <div className="flex flex-col justify-between flex-grow text-center md:text-left z-10 w-full min-w-0 py-2 self-stretch">
                    <div className="space-y-3 mb-6">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none text-white truncate w-full drop-shadow-md">
                            {track.title}
                        </h1>
                        <p className="text-2xl md:text-3xl text-white/70 font-light truncate w-full">
                            {track.interprete || "Artiste inconnu"}
                        </p>
                        <div className="flex items-center justify-center md:justify-start gap-2 text-sm text-white/50 font-medium pt-1">
                            <Play size={14} fill="currentColor" className="text-white/40" />
                            <span>
                                {(track.plays ?? 0).toLocaleString("fr-FR")} {(track.plays ?? 0) > 1 ? "écoutes" : "écoute"}
                            </span>
                        </div>
                    </div>

                    {/* Les trois boutons d'action */}
                    <div className="flex flex-col md:flex-row md:flex-wrap items-stretch md:items-center md:justify-start gap-3 pt-4 w-full">
                        <button
                            onClick={() => track && editTrack(track)}
                            className="w-full md:w-auto px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-sm text-white font-semibold flex items-center justify-center gap-2 transition-all hover:border-white/25 shadow-md cursor-pointer"
                        >
                            <Edit2 size={16} className="text-zinc-300" />
                            <span>Éditer les informations</span>
                        </button>
                        <button
                            onClick={() => setIsShareModalOpen(true)}
                            className="w-full md:w-auto px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-sm text-white font-semibold flex items-center justify-center gap-2 transition-all hover:border-white/25 shadow-md cursor-pointer"
                        >
                            <UsersRound size={16} className="text-zinc-300" />
                            <span>Collaborateurs</span>
                        </button>
                        <button
                            onClick={() => track && openAddToPlaylistModal(track)}
                            className="w-full md:w-auto px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-sm text-white font-semibold flex items-center justify-center gap-2 transition-all hover:border-white/25 shadow-md cursor-pointer"
                        >
                            <ListPlus size={16} className="text-zinc-300" />
                            <span>Playlist</span>
                        </button>
                        <div className="relative w-full md:w-auto">
                            <button
                                onClick={() => setIsPublicShareOpen(!isPublicShareOpen)}
                                className="w-full md:w-auto px-5 py-2.5 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 rounded-xl text-sm text-blue-400 font-semibold flex items-center justify-center gap-2 transition-all hover:border-blue-500/30 shadow-md cursor-pointer"
                            >
                                <Globe size={16} />
                                <span>Partage public</span>
                            </button>
                            {isPublicShareOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setIsPublicShareOpen(false)}></div>
                                    <div className="absolute top-full left-1/2 md:left-auto md:right-0 -translate-x-1/2 md:translate-x-0 mt-2 w-80 bg-[#181818] border border-[#2a2a2a] rounded-xl shadow-xl z-50 p-4 animate-in fade-in-0 zoom-in-95 text-left">
                                        <h4 className="text-sm font-medium text-white mb-2">Lien public</h4>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                readOnly
                                                value={`${window.location.origin}/p/${track?.id}`}
                                                className="flex-1 bg-black border border-[#333] rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-blue-500/50 transition-colors"
                                                onClick={(e) => (e.target as HTMLInputElement).select()}
                                            />
                                            <button
                                                onClick={handleCopyPublicLink}
                                                className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors cursor-pointer shrink-0"
                                                title="Copier le lien"
                                            >
                                                {isCopied ? <Check size={16} /> : <Copy size={16} />}
                                            </button>
                                        </div>
                                        <p className="text-xs text-zinc-500 mt-2">
                                            Toute personne disposant de ce lien pourra écouter le morceau.
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Contenu Principal */}
            <div className="w-full">
                <div className="space-y-8">
                    {/* Section Informations */}
                    <div className="bg-[#111] border border-white/5 rounded-3xl p-6 space-y-6">
                        <h3 className="text-lg font-medium text-white/80 flex items-center gap-2 border-b pb-4">
                            <Activity size={20} className="text-white/60" /> Informations
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="space-y-2">
                                <span className="text-xs text-white/40 uppercase tracking-widest font-bold flex items-center gap-2">
                                    <Activity size={12} /> BPM
                                </span>
                                <div className="flex items-center justify-between">
                                    <span className="text-md truncate">{track.bpm || "-"}</span>
                                    {(!track.bpm || track.bpm === "-" || track.bpm === "") && (
                                        <button
                                            onClick={handleAutoDetectBpm}
                                            disabled={isDetectingBpm}
                                            className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                                            title="Détecter automatiquement"
                                        >
                                            {isDetectingBpm ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <span className="text-xs text-white/40 uppercase tracking-widest font-bold flex items-center gap-2">
                                    <Music size={12} /> Clé
                                </span>
                                <span className="text-md truncate">{track.key || "-"}</span>
                            </div>
                            <div className="space-y-2">
                                <span className="text-xs text-white/40 uppercase tracking-widest font-bold flex items-center gap-2">
                                    <Disc size={12} /> Type
                                </span>
                                <span className="text-md capitalize truncate">{track.type || "N/A"}</span>
                            </div>
                            <div className="space-y-2">
                                <span className="text-xs text-white/40 uppercase tracking-widest font-bold flex items-center gap-2">
                                    <Calendar size={12} /> Ajouté le
                                </span>
                                <span className="text-md truncate">{track.date}</span>
                            </div>
                        </div>
                    </div>

                    {/* Liste des Crédits */}
                    <div className="bg-[#111] border border-white/5 rounded-3xl p-8 space-y-8">
                        <h3 className="text-lg font-medium text-white/80 flex items-center gap-2 border-b pb-4">
                            <User size={20} className="text-white/60" /> Crédits
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
                            {/* Interprète et Auteur pour les morceaux */}
                            {track.type === 'morceau' && (
                                <>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-white/40 text-xs uppercase tracking-widest font-bold"><User size={14} /> Interprète</div>
                                        <div className="text-md font-light">{track.interprete || "-"}</div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-white/40 text-xs uppercase tracking-widest font-bold"><Edit3 size={14} /> Auteur</div>
                                        <div className="text-md font-light">{track.auteur || "-"}</div>
                                    </div>
                                </>
                            )}

                            {/* Beatmaker(s) affiché pour tous les types */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-white/40 text-xs uppercase tracking-widest font-bold"><Mic2 size={14} /> Beatmaker(s)</div>
                                <div className="text-md font-light">{track.beatmaker || "-"}</div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-white/40 text-xs uppercase tracking-widest font-bold">
                                    <Sliders size={14} /> Ingénieur son
                                </div>
                                <div className="text-md font-light">{track.soundEngineer || "-"}</div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-white/40 text-xs uppercase tracking-widest font-bold">
                                    <Disc size={14} /> Genre
                                </div>
                                <div className="text-md font-light">{track.genre || "Non spécifié"}</div>
                            </div>

                        </div>
                    </div>

                    {/* Historique des Versions */}
                    <div className="bg-[#111] border border-white/5 rounded-3xl p-8 space-y-6">
                        <h3 className="text-lg font-medium text-white/80 flex items-center gap-2">
                            <History size={20} /> Historique des versions
                        </h3>

                        <div className="space-y-2">
                            {track.versions && track.versions.length > 0 ? (
                                track.versions.slice().reverse().map((version) => (
                                    <div key={version.id} className="bg-white/5 rounded-xl border border-transparent hover:border-white/5 transition overflow-hidden">
                                        <div className="flex items-center justify-between p-4">
                                            <div className="flex items-center gap-4">
                                                <button
                                                    onClick={() => playVersion(version)}
                                                    className="w-8 h-8 flex items-center justify-center bg-white/10 rounded-full hover:bg-white hover:text-black transition-colors"
                                                >
                                                    <Play size={12} fill="currentColor" className="ml-0.5" />
                                                </button>
                                                <div>
                                                    <div className="font-bold text-sm text-white flex items-center gap-2">
                                                        {version.name}
                                                        {version.url === track.url ? (
                                                            <span className="text-[10px] bg-white text-black px-1.5 py-0.5 rounded font-bold uppercase">Actuelle</span>
                                                        ) : (
                                                            <button
                                                                onClick={() => restoreVersion(track, version)}
                                                                className="text-[10px] bg-white/10 hover:bg-white/20 text-white/60 hover:text-white px-2 py-0.5 rounded font-medium uppercase transition-colors cursor-pointer"
                                                            >
                                                                Définir comme actuelle
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {(track.userId === user?.uid || version.authorId === user?.uid) && (
                                                    <button
                                                        onClick={() => handleDeleteVersion(version.id)}
                                                        className="p-2 text-white/40 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-colors cursor-pointer"
                                                        title="Supprimer la version"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => setExpandedVersionId(expandedVersionId === version.id ? null : version.id)}
                                                    className={`p-2 rounded-full transition-all duration-200 ${expandedVersionId === version.id ? 'bg-white text-black rotate-180' : 'text-white/40 hover:text-white hover:bg-white/10'} cursor-pointer`}
                                                >
                                                    <ChevronDown size={20} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Section Détails & Commentaires */}
                                        {expandedVersionId === version.id && (
                                            <div className="px-4 pb-4 pt-0 space-y-4">
                                                <div className="h-px w-full bg-white/5 mb-4"></div>

                                                {/* Informations Version */}
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-white/5 p-4 rounded-xl mb-6">
                                                    <div className="space-y-1">
                                                        <div className="text-[10px] uppercase text-white/40 font-bold tracking-wider flex items-center gap-1.5"><Calendar size={10} /> Date d'ajout</div>
                                                        <div className="text-sm font-medium text-white/90">{version.createdAt}</div>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <div className="text-[10px] uppercase text-white/40 font-bold tracking-wider flex items-center gap-1.5"><Activity size={10} /> Débit</div>
                                                        <div className="text-sm font-medium text-white/90">{version.bitrate ? `${version.bitrate} kbps` : "-"}</div>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <div className="text-[10px] uppercase text-white/40 font-bold tracking-wider flex items-center gap-1.5"><Activity size={10} /> Échant.</div>
                                                        <div className="text-sm font-medium text-white/90">{version.sampleRate ? `${version.sampleRate} Hz` : "-"}</div>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <div className="text-[10px] uppercase text-white/40 font-bold tracking-wider flex items-center gap-1.5"><User size={10} /> Ajouté par</div>
                                                        <div className="flex items-center gap-2">
                                                            {(version.authorPhotoUrl || owner?.photoURL) ? (
                                                                <img src={version.authorPhotoUrl || owner?.photoURL} className="w-4 h-4 rounded-full object-cover" alt={version.authorName || owner?.displayName} />
                                                            ) : (
                                                                <div className="w-4 h-4 rounded-full bg-white/10 flex items-center justify-center"><User size={8} /></div>
                                                            )}
                                                            <div className="text-sm font-medium text-white/90 truncate">{version.authorName || owner?.displayName || "Inconnu"}</div>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <div className="text-[10px] uppercase text-white/40 font-bold tracking-wider flex items-center gap-1.5"><Clock size={10} /> Durée</div>
                                                        <div className="text-sm font-medium text-white/90 font-mono">{version.duration}</div>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <div className="text-[10px] uppercase text-white/40 font-bold tracking-wider flex items-center gap-1.5"><FileAudio size={10} /> Type</div>
                                                        <div className="text-sm font-medium text-white/90 uppercase">
                                                            {(() => {
                                                                const mime = version.fileType || "";
                                                                // 1. Priorité au type MIME si disponible
                                                                if (mime.includes("wav")) return "WAV";
                                                                if (mime.includes("mpeg") || mime.includes("mp3")) return "MP3";
                                                                if (mime.includes("aiff") || mime.includes("x-aiff")) return "AIFF";
                                                                if (mime.includes("flac")) return "FLAC";
                                                                if (mime.includes("ogg")) return "OGG";
                                                                if (mime.includes("m4a") || mime.includes("mp4") || mime.includes("x-m4a")) return "M4A";

                                                                // 2. Fallback sur l'extension de l'URL (pour les anciens fichiers ou types inconnus)
                                                                try {
                                                                    const urlPath = version.url?.split('?')[0] || "";
                                                                    const ext = urlPath.split('.').pop()?.toLowerCase();
                                                                    if (ext === "mp3") return "MP3";
                                                                    if (ext === "wav") return "WAV";
                                                                    if (ext === "aif" || ext === "aiff") return "AIFF";
                                                                    if (ext === "flac") return "FLAC";
                                                                    if (ext === "m4a") return "M4A";
                                                                    if (ext === "ogg") return "OGG";
                                                                } catch (e) { }

                                                                return mime ? mime.replace('audio/', '').toUpperCase() : "AUDIO";
                                                            })()}
                                                        </div>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <div className="text-[10px] uppercase text-white/40 font-bold tracking-wider flex items-center gap-1.5"><HardDrive size={10} /> Poids</div>
                                                        <div className="text-sm font-medium text-white/90">
                                                            {version.size ? (version.size / (1024 * 1024)).toFixed(2) + ' Mo' : (expandedVersionId === version.id ? "..." : "-")}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="text-xs font-bold text-white/40 uppercase tracking-widest">
                                                    {version.comments?.length || 0} Commentaire{(version.comments?.length || 0) > 1 ? 's' : ''}
                                                </div>

                                                {/* Liste des commentaires */}
                                                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                                                    {version.comments && version.comments.length > 0 ? (
                                                        version.comments.map((comment: any) => {
                                                            // Vérification robuste de l'auteur (supporte uid ou userId)
                                                            const isAuthor = user && ((comment.uid && comment.uid === user.uid) || (comment.userId && comment.userId === user.uid));

                                                            return (
                                                                <div key={comment.id} className="text-sm group">
                                                                    <div className="flex items-start gap-3">
                                                                        <div className="w-8 h-8 rounded-full bg-white/10 overflow-hidden shrink-0">
                                                                            {comment.authorPhotoUrl ? (
                                                                                <img src={comment.authorPhotoUrl} alt={comment.author} className="w-full h-full object-cover" />
                                                                            ) : (
                                                                                <div className="w-full h-full flex items-center justify-center text-white/50">
                                                                                    <User size={16} />
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                        <div className="flex-1">
                                                                            <div className="flex items-center justify-between">
                                                                                <div className="flex items-center gap-2">
                                                                                    <span className="font-bold text-white">{comment.author}</span>
                                                                                    {comment.timestamp && (
                                                                                        <span className="text-xs font-mono text-white/70 bg-white/10 px-2 py-1 rounded flex items-center gap-1.5"><Clock size={12} /> {comment.timestamp}</span>
                                                                                    )}
                                                                                </div>
                                                                                <div className="text-[10px] text-white/30">{comment.createdAt}</div>
                                                                            </div>

                                                                            {editingCommentId === comment.id ? (
                                                                                <div className="mt-2 flex gap-2">
                                                                                    <input
                                                                                        type="text"
                                                                                        value={editedCommentText}
                                                                                        onChange={(e) => setEditedCommentText(e.target.value)}
                                                                                        className="flex-1 bg-black/40 border border-white/10 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-white/30"
                                                                                        autoFocus
                                                                                    />
                                                                                    <button onClick={() => handleEditComment(version.id, comment.id)} className="text-green-400 hover:text-green-300"><Check size={16} /></button>
                                                                                    <button onClick={() => setEditingCommentId(null)} className="text-red-400 hover:text-red-300"><X size={16} /></button>
                                                                                </div>
                                                                            ) : (
                                                                                <div className="flex justify-between items-start mt-0.5">
                                                                                    <span className="text-white/70">{comment.text}</span>
                                                                                    {isAuthor && (
                                                                                        <div className="flex items-center gap-2">
                                                                                            <button onClick={() => { setEditingCommentId(comment.id); setEditedCommentText(comment.text); }} className="text-white/40 hover:text-white transition-colors" title="Modifier"><Edit2 size={12} /></button>
                                                                                            <button onClick={() => handleDeleteComment(version.id, comment.id)} className="text-white/40 hover:text-red-400 transition-colors" title="Supprimer"><Trash2 size={12} /></button>
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })
                                                    ) : (
                                                        <div className="text-xs text-white/30 italic">Aucun commentaire pour cette version.</div>
                                                    )}
                                                </div>

                                                {/* Input */}
                                                <div className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        value={newCommentTimestamp}
                                                        onChange={(e) => {
                                                            const val = e.target.value.replace(/[^0-9:]/g, "");
                                                            if (val.length === 2 && !val.includes(":") && val.length > newCommentTimestamp.length) {
                                                                setNewCommentTimestamp(val + ":");
                                                            } else if (val.length <= 5) {
                                                                setNewCommentTimestamp(val);
                                                            }
                                                        }}
                                                        placeholder="00:00"
                                                        className="w-16 bg-black/20 border border-white/10 rounded-lg px-2 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors text-center font-mono"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={newComment}
                                                        onChange={(e) => setNewComment(e.target.value)}
                                                        onKeyDown={(e) => e.key === 'Enter' && handlePostComment(version.id)}
                                                        placeholder="Ajouter un commentaire..."
                                                        className="flex-1 bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors"
                                                    />
                                                    <button
                                                        onClick={() => handlePostComment(version.id)}
                                                        disabled={!newComment.trim()}
                                                        className="p-2 bg-white text-black rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                                    >
                                                        <Send size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="text-white/30 text-sm italic">Aucune version archivée.</div>
                            )}
                        </div>

                        <div className="flex justify-center pt-2">
                            <button
                                onClick={() => !isUploading && fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-5 py-2.5 rounded-full text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                            >
                                {isUploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                                {isUploading ? "Envoi..." : "Ajouter une version"}
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="audio/*"
                                onChange={handleVersionUpload}
                            />
                        </div>
                    </div>

                    {/* Paroles */}
                    <div className="bg-[#111] border border-white/5 rounded-3xl p-8 space-y-6">
                        <h3 className="text-lg font-medium text-white/80 flex items-center gap-2">
                            <AlignLeft size={20} /> Paroles
                        </h3>
                        <div className="text-white/70 whitespace-pre-wrap font-mono text-sm leading-relaxed">
                            {track.lyrics || <span className="italic text-white/30">Aucune parole disponible.</span>}
                        </div>
                    </div>
                </div>

                {/* Zone dangereuse - Suppression (tout en bas) */}
                {track.userId === user?.uid && (
                    <div className="mt-16 flex justify-center w-full">
                        <button
                            onClick={handleDelete}
                            className="px-6 py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-sm text-red-400 font-semibold flex items-center gap-2 transition-colors shadow-md cursor-pointer"
                        >
                            <Trash2 size={18} />
                            <span>Supprimer le morceau définitivement</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Share Modal */}
            {isShareModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setIsShareModalOpen(false)}>
                    <div className="bg-[#111] border border-white/10 rounded-2xl p-6 w-full max-w-md m-4" onClick={e => e.stopPropagation()}>
                        <h3 className="text-xl font-bold mb-4">Partager ce morceau</h3>
                        <p className="text-white/60 text-sm mb-4">Ajoutez un collaborateur par son email.</p>

                        <div className="space-y-4">
                            <div className="relative space-y-2">
                                <div className="flex gap-2">
                                    <input
                                        type="email"
                                        value={shareEmail}
                                        onChange={(e) => handleSearchUsers(e.target.value)}
                                        placeholder="Email de l'utilisateur"
                                        autoComplete="off"
                                        className="flex-1 bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors"
                                    />
                                    <button
                                        onClick={handleShare}
                                        disabled={!shareEmail.trim()}
                                        className="px-4 py-2 rounded-xl font-bold bg-white text-black hover:bg-gray-200 transition-colors disabled:opacity-50"
                                    >
                                        Ajouter
                                    </button>
                                </div>

                                {(searchResults.length > 0 || (shareEmail.length > 0 && !selectedUser)) && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-[#222] border border-white/10 rounded-xl overflow-hidden z-100 shadow-2xl">
                                        {isSearching ? (
                                            <div className="p-4 text-center text-white/40 text-sm">Recherche en cours...</div>
                                        ) : searchResults.length > 0 ? (
                                            <div className="max-h-60 overflow-y-auto">
                                                {searchResults.map(user => (
                                                    <button
                                                        key={user.id}
                                                        onClick={() => {
                                                            setShareEmail(user.email);
                                                            setSelectedUser(user);
                                                            setSearchResults([]);
                                                        }}
                                                        className="w-full flex items-center gap-3 p-3 hover:bg-white/5 transition-colors text-left border-b border-white/5 last:border-0"
                                                    >
                                                        <div className="w-8 h-8 rounded-full bg-white/10 overflow-hidden shrink-0">
                                                            {user.photoURL ? (
                                                                <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center bg-white/5 text-white/50">
                                                                    <User size={16} />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-sm font-medium text-white truncate">{user.displayName || "Utilisateur sans nom"}</div>
                                                            <div className="text-xs text-white/50 truncate">{user.email}</div>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        ) : shareEmail.length > 0 ? (
                                            <div className="p-4 text-center text-white/40 text-sm">Aucun utilisateur trouvé</div>
                                        ) : null}
                                    </div>
                                )}
                            </div>

                            {((track.sharedWith && track.sharedWith.length > 0) || ((track as any).pendingCollaborators && (track as any).pendingCollaborators.length > 0)) && (
                                <div className="mt-4">
                                    <h4 className="text-sm font-medium text-white/80 mb-2">Partagé avec :</h4>
                                    <div className="space-y-2">
                                        {track.sharedWith?.map((email: string, index: number) => (
                                            <div key={index} className="flex justify-between items-center bg-white/5 rounded-lg px-3 py-2">
                                                <span className="text-sm text-white/70">{email}</span>
                                                <button onClick={() => handleRemoveShare(email)} className="text-white/40 hover:text-red-400 transition-colors">
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        ))}
                                        {(track as any).pendingCollaborators?.map((pending: any, index: number) => (
                                            <div key={`pending-${index}`} className="flex justify-between items-center bg-white/5 border border-dashed border-white/20 rounded-lg px-3 py-2 opacity-70">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm text-white/70">{pending.email}</span>
                                                    <span className="text-[10px] bg-yellow-500/20 text-yellow-500 px-2 py-0.5 rounded uppercase font-bold">En attente</span>
                                                </div>
                                                <button onClick={() => handleCancelInvite(pending)} className="text-white/40 hover:text-red-400 transition-colors">
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end gap-3 mt-6">
                                <button onClick={() => setIsShareModalOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 transition-colors">Fermer</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
