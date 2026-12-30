"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MailX, CheckCircle2, AlertCircle, Loader2, ArrowLeft } from "lucide-react";

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const uid = searchParams.get("uid") || "";
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";

  const isValidParams = Boolean(uid && email && token);

  const [status, setStatus] = useState<"idle" | "loading" | "unsubscribed" | "resubscribed" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleAction = async (action: "unsubscribe" | "resubscribe") => {
    setStatus("loading");
    setErrorMessage(null);

    try {
      const response = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, email, token, action }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Impossible de traiter votre demande.");
      }

      setStatus(action === "unsubscribe" ? "unsubscribed" : "resubscribed");
    } catch (err: any) {
      setErrorMessage(err.message || "Une erreur est survenue.");
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-[#111114] border border-[#222228] rounded-3xl p-8 text-center shadow-2xl">
        {!isValidParams ? (
          <>
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-5">
              <AlertCircle size={26} className="text-red-400" />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">Lien invalide</h1>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              Ce lien de désinscription est incomplet ou invalide. Vous pouvez également nous écrire directement à{" "}
              <a href="mailto:contact@rawdio.fr" className="text-white underline">
                contact@rawdio.fr
              </a>
              .
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-black text-sm font-semibold rounded-xl hover:bg-zinc-200 transition-colors"
            >
              <ArrowLeft size={16} />
              Retour sur Rawdio
            </Link>
          </>
        ) : status === "unsubscribed" ? (
          <>
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 size={26} className="text-emerald-400" />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">Désinscription confirmée</h1>
            <p className="text-sm text-zinc-400 leading-relaxed mb-2">
              L&apos;adresse <strong className="text-zinc-200">{email}</strong> ne recevra plus les actualités produit de Rawdio.
            </p>
            <p className="text-xs text-zinc-500 leading-relaxed mb-6">
              Les emails essentiels liés à votre compte (invitations de collaboration, sécurité) restent actifs.
            </p>
            <div className="flex flex-col gap-3">
              <Link
                href="/"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-white text-black text-sm font-semibold rounded-xl hover:bg-zinc-200 transition-colors"
              >
                Retour sur Rawdio
              </Link>
              <button
                type="button"
                onClick={() => handleAction("resubscribe")}
                className="text-xs text-zinc-400 hover:text-white underline transition-colors cursor-pointer"
              >
                C&apos;était une erreur ? Me réinscrire
              </button>
            </div>
          </>
        ) : status === "resubscribed" ? (
          <>
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 size={26} className="text-emerald-400" />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">Réinscription confirmée</h1>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              Vous recevrez de nouveau les actualités produit de Rawdio sur{" "}
              <strong className="text-zinc-200">{email}</strong>.
            </p>
            <Link
              href="/"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-white text-black text-sm font-semibold rounded-xl hover:bg-zinc-200 transition-colors"
            >
              Retour sur Rawdio
            </Link>
          </>
        ) : (
          <>
            <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-5">
              <MailX size={26} className="text-zinc-300" />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">Se désinscrire des actualités</h1>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              Confirmez-vous ne plus vouloir recevoir les emails d&apos;actualités produit de Rawdio sur{" "}
              <strong className="text-zinc-200">{email}</strong> ?
            </p>

            {errorMessage && (
              <div className="mb-4 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2.5">
                {errorMessage}
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={status === "loading"}
                onClick={() => handleAction("unsubscribe")}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-white text-black text-sm font-bold rounded-xl hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Traitement en cours...</span>
                  </>
                ) : (
                  <span>Confirmer la désinscription</span>
                )}
              </button>
              <Link
                href="/"
                className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors py-1"
              >
                Annuler et retourner sur Rawdio
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center text-zinc-500">
          <Loader2 size={28} className="animate-spin" />
        </div>
      }
    >
      <UnsubscribeContent />
    </Suspense>
  );
}

