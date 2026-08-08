"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";

function InviteContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [errorMessage, setErrorMessage] = useState("");

    const trackId = searchParams.get("trackId");
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    useEffect(() => {
        const processInvite = async () => {
            if (!trackId || !token || !email) {
                setStatus("error");
                setErrorMessage("Lien d'invitation invalide ou incomplet.");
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
                    if (trackData.sharedWith?.includes(email)) {
                        setStatus("success");
                        setTimeout(() => router.push(`/track/${trackId}`), 2000);
                        return;
                    }
                    setStatus("error");
                    setErrorMessage("Cette invitation a expiré, est invalide, ou a été annulée.");
                    return;
                }

                // L'invitation est valide, on met à jour Firestore
                await updateDoc(trackRef, {
                    pendingCollaborators: arrayRemove(inviteMatch),
                    sharedWith: arrayUnion(email)
                });

                setStatus("success");
                
                // Redirection après succès
                setTimeout(() => {
                    router.push(`/track/${trackId}`);
                }, 2000);

            } catch (error) {
                console.error("Erreur lors de l'acceptation:", error);
                setStatus("error");
                setErrorMessage("Une erreur réseau est survenue.");
            }
        };

        processInvite();
    }, [trackId, token, email, router]);

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
            {status === "loading" && (
                <div className="flex flex-col items-center gap-4 text-white/60">
                    <Loader2 size={48} className="animate-spin text-white/20" />
                    <h2 className="text-xl font-medium">Vérification de l'invitation...</h2>
                </div>
            )}

            {status === "success" && (
                <div className="flex flex-col items-center gap-4 text-green-400">
                    <CheckCircle2 size={64} />
                    <h2 className="text-2xl font-bold text-white">Invitation acceptée !</h2>
                    <p className="text-white/60">Vous allez être redirigé vers le morceau...</p>
                </div>
            )}

            {status === "error" && (
                <div className="flex flex-col items-center gap-6 text-red-400">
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
