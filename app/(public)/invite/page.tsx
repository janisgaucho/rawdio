"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Loader2, CheckCircle2, XCircle, LogIn } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthContext";
import { useAuthModal } from "@/components/auth/AuthModal";

function InviteContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, loading: authLoading } = useAuth();
    const { openModal } = useAuthModal();
    const [status, setStatus] = useState<"loading" | "success" | "error" | "requires_auth" | "pending_action">("loading");
    const [errorMessage, setErrorMessage] = useState("");
    const [trackInfo, setTrackInfo] = useState<{ id: string, title: string, interprete: string } | null>(null);
    const [inviteMatchData, setInviteMatchData] = useState<any>(null);

    const trackId = searchParams.get("trackId");
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    useEffect(() => {
        const processInvite = async () => {
            // Attendre que l'auth soit chargée
            if (authLoading) return;

            if (!trackId || !token || !email) {
                setStatus("error");
                setErrorMessage("Lien d'invitation invalide ou incomplet.");
                return;
            }

            if (!user) {
                setStatus("requires_auth");
                return;
            }

            try {
                const trackRef = doc(db, "tracks", trackId);
                const trackSnap = await getDoc(trackRef);

                if (!trackSnap.exists()) {
                    setStatus("error");
                    setErrorMessage("Ce morceau n'existe plus.");
                    return;
                }

                const trackData = trackSnap.data();
                const pendingCollaborators = trackData.pendingCollaborators || [];
                
                const inviteMatch = pendingCollaborators.find((p: any) => p.email === email && p.token === token);

                if (!inviteMatch) {
                    // Peut-être que l'invitation a déjà été acceptée
                    if (trackData.sharedWith?.includes(user.email) || trackData.sharedWith?.includes(email)) {
                        setStatus("success");
                        setTimeout(() => router.push(`/track/${trackId}`), 2000);
                        return;
                    }
                    setStatus("error");
                    setErrorMessage("Cette invitation a expiré, est invalide, ou a été annulée.");
                    return;
                }

                // L'invitation est valide, on affiche les détails pour acceptation
                setTrackInfo({
                    id: trackId,
                    title: trackData.title || "Titre inconnu",
                    interprete: trackData.interprete || "Artiste inconnu"
                });
                setInviteMatchData(inviteMatch);
                setStatus("pending_action");

            } catch (error) {
                console.error("Erreur lors de la vérification:", error);
                setStatus("error");
                setErrorMessage("Une erreur réseau est survenue ou vous n'avez pas l'autorisation.");
            }
        };

        processInvite();
    }, [trackId, token, email, router, user, authLoading]);

    const handleAccept = async () => {
        if (!trackInfo || !inviteMatchData || !user) return;
        setStatus("loading");
        try {
            const trackRef = doc(db, "tracks", trackInfo.id);
            await updateDoc(trackRef, {
                pendingCollaborators: arrayRemove(inviteMatchData),
                sharedWith: arrayUnion(user.email)
            });
            setStatus("success");
            setTimeout(() => {
                router.push(`/track/${trackInfo.id}`);
            }, 2000);
        } catch (error) {
            console.error("Erreur lors de l'acceptation:", error);
            setStatus("error");
            setErrorMessage("Erreur lors de l'acceptation de l'invitation.");
        }
    };

    const handleDecline = async () => {
        if (!trackInfo || !inviteMatchData) return;
        setStatus("loading");
        try {
            const trackRef = doc(db, "tracks", trackInfo.id);
            await updateDoc(trackRef, {
                pendingCollaborators: arrayRemove(inviteMatchData)
            });
            router.push("/");
        } catch (error) {
            console.error("Erreur lors du refus:", error);
            setStatus("error");
            setErrorMessage("Erreur lors du refus de l'invitation.");
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
            {(status === "loading" || authLoading) && (
                <div className="flex flex-col items-center gap-4 text-white/60">
                    <Loader2 size={48} className="animate-spin text-white/20" />
                    <h2 className="text-xl font-medium">Vérification de l'invitation...</h2>
                </div>
            )}

            {status === "requires_auth" && (
                <div className="flex flex-col items-center gap-6 text-white">
                    <LogIn size={64} className="text-blue-400" />
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold">Connexion requise</h2>
                        <p className="text-white/60">Vous devez avoir un compte Rawdio pour accepter cette invitation.</p>
                    </div>
                    <button 
                        onClick={openModal}
                        className="px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors mt-4 cursor-pointer"
                    >
                        Se connecter / Créer un compte
                    </button>
                </div>
            )}

            {status === "pending_action" && trackInfo && (
                <div className="flex flex-col items-center gap-6 max-w-md w-full bg-[#111] p-8 rounded-3xl border border-white/10 shadow-2xl">
                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-2">
                        <CheckCircle2 size={40} className="text-white/40" />
                    </div>
                    <div className="space-y-2 text-center">
                        <h2 className="text-2xl font-bold text-white">Invitation à collaborer</h2>
                        <p className="text-white/60 text-sm">Vous avez été invité(e) à rejoindre le morceau :</p>
                    </div>
                    
                    <div className="bg-black/50 w-full p-4 rounded-xl border border-white/5 space-y-1">
                        <div className="text-xl font-bold text-white truncate">{trackInfo.title}</div>
                        <div className="text-sm text-white/50 truncate">{trackInfo.interprete}</div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full mt-4">
                        <button 
                            onClick={handleDecline}
                            className="flex-1 px-4 py-3 bg-white/5 hover:bg-red-500/10 text-white hover:text-red-400 border border-transparent hover:border-red-500/20 font-bold rounded-xl transition-all cursor-pointer"
                        >
                            Refuser
                        </button>
                        <button 
                            onClick={handleAccept}
                            className="flex-1 px-4 py-3 bg-white text-black hover:bg-gray-200 font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)] cursor-pointer"
                        >
                            Accepter
                        </button>
                    </div>
                </div>
            )}

            {status === "success" && (
                <div className="flex flex-col items-center gap-4 text-green-400 bg-[#111] p-12 rounded-3xl border border-green-500/20">
                    <CheckCircle2 size={64} className="animate-bounce" />
                    <h2 className="text-2xl font-bold text-white">Invitation acceptée !</h2>
                    <p className="text-white/60">Vous allez être redirigé vers le morceau...</p>
                </div>
            )}

            {status === "error" && (
                <div className="flex flex-col items-center gap-6 text-red-400 bg-[#111] p-8 rounded-3xl border border-red-500/20">
                    <XCircle size={64} />
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold text-white">Invitation invalide</h2>
                        <p className="text-white/60">{errorMessage}</p>
                    </div>
                    <Link 
                        href="/" 
                        className="px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors mt-4"
                    >
                        Retour à l'accueil
                    </Link>
                </div>
            )}
        </div>
    );
}

export default function InvitePage() {
    return (
        <div className="w-full max-w-7xl mx-auto pt-20">
            <Suspense fallback={<div className="flex justify-center p-20"><Loader2 className="animate-spin text-white/50" /></div>}>
                <InviteContent />
            </Suspense>
        </div>
    );
}
