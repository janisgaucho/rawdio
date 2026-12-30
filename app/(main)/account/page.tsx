"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import {
  User,
  Loader2,
  Pencil,
  Check,
  X,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Briefcase,
  PenTool,
  Mic2,
  KeyboardMusic,
  Sliders,
  Save,
} from "lucide-react";

const AVAILABLE_ROLES = [
  { id: "Auteur", label: "Auteur", icon: PenTool },
  { id: "Interprète", label: "Interprète", icon: Mic2 },
  { id: "Beatmaker", label: "Beatmaker", icon: KeyboardMusic },
  { id: "Ingénieur son", label: "Ingénieur son", icon: Sliders },
] as const;

export default function AccountPage() {
  const { user, loading, updateUsername, updateUserPassword } = useAuth();
  const router = useRouter();
  const [imageError, setImageError] = useState(false);
  const [pseudo, setPseudo] = useState("");
  const [isEditingPseudo, setIsEditingPseudo] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [roles, setRoles] = useState<string[]>([]);
  const [labelName, setLabelName] = useState("");
  const [studioName, setStudioName] = useState("");
  const [savedProProfile, setSavedProProfile] = useState<{ roles: string[]; label: string; studio: string }>({
    roles: [],
    label: "",
    studio: "",
  });
  const [isSavingPro, setIsSavingPro] = useState(false);
  const [proError, setProError] = useState<string | null>(null);
  const [proSuccess, setProSuccess] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  // Redirection si non connecté
  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

  // Reset de l'erreur si l'utilisateur change
  useEffect(() => {
    setImageError(false);
  }, [user?.photoURL]);

  // Initialiser le pseudo quand l'user est chargé
  useEffect(() => {
    if (user?.displayName) setPseudo(user.displayName);
  }, [user]);

  // Charger le profil professionnel depuis Firestore
  useEffect(() => {
    if (!user) return;
    const fetchProProfile = async () => {
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) {
          const data = snap.data();
          const loadedRoles = Array.isArray(data.roles) ? data.roles : [];
          const loadedLabel = typeof data.label === "string" ? data.label : "";
          const loadedStudio = typeof data.studio === "string" ? data.studio : "";
          setRoles(loadedRoles);
          setLabelName(loadedLabel);
          setStudioName(loadedStudio);
          setSavedProProfile({
            roles: loadedRoles,
            label: loadedLabel,
            studio: loadedStudio,
          });
        }
      } catch (error) {
        console.error("Erreur chargement profil professionnel:", error);
      }
    };
    fetchProProfile();
  }, [user]);

  const toggleRole = (roleId: string) => {
    setProSuccess(null);
    setProError(null);
    setRoles((prev) =>
      prev.includes(roleId) ? prev.filter((r) => r !== roleId) : [...prev, roleId]
    );
  };

  const hasProChanges =
    JSON.stringify([...roles].sort()) !== JSON.stringify([...savedProProfile.roles].sort()) ||
    labelName.trim() !== savedProProfile.label ||
    studioName.trim() !== savedProProfile.studio;

  const handleSaveProProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProError(null);
    setProSuccess(null);
    setIsSavingPro(true);

    const cleanedLabel = labelName.trim();
    const cleanedStudio = studioName.trim();

    try {
      await setDoc(
        doc(db, "users", user.uid),
        {
          roles,
          label: cleanedLabel,
          studio: cleanedStudio,
        },
        { merge: true }
      );
      setLabelName(cleanedLabel);
      setStudioName(cleanedStudio);
      setSavedProProfile({
        roles: [...roles],
        label: cleanedLabel,
        studio: cleanedStudio,
      });
      setProSuccess("Profil professionnel mis à jour.");
    } catch (error) {
      console.error("Erreur mise à jour profil professionnel:", error);
      setProError("Impossible d'enregistrer vos informations. Veuillez réessayer.");
    } finally {
      setIsSavingPro(false);
    }
  };

  const handleSavePseudo = async () => {
    if (!user || !pseudo.trim()) return;
    if (pseudo.trim() === (user.displayName || "")) {
      setIsEditingPseudo(false);
      return;
    }
    setIsSaving(true);
    try {
      await updateUsername(pseudo.trim());
      setIsEditingPseudo(false);
    } catch (error) {
      console.error("Erreur mise à jour pseudo:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setPseudo(user?.displayName || "");
    setIsEditingPseudo(false);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword.length < 6) {
      setPasswordError("Le nouveau mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }

    if (newPassword === currentPassword) {
      setPasswordError("Le nouveau mot de passe doit être différent de l'actuel.");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await updateUserPassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("Mot de passe mis à jour avec succès.");
    } catch (err: any) {
      const code = err?.code;
      if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
        setPasswordError("Le mot de passe actuel est incorrect.");
      } else if (code === "auth/weak-password") {
        setPasswordError("Le nouveau mot de passe est trop faible (6 caractères minimum).");
      } else if (code === "auth/too-many-requests") {
        setPasswordError("Trop de tentatives. Veuillez réessayer plus tard.");
      } else if (code === "auth/requires-recent-login") {
        setPasswordError("Veuillez vous reconnecter avant de modifier votre mot de passe.");
      } else {
        setPasswordError("Impossible de modifier le mot de passe. Veuillez réessayer.");
      }
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const providerData = auth.currentUser?.providerData ?? user?.providerData ?? [];
  const hasPasswordProvider = providerData.some((p) => p.providerId === "password");

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center text-white/50">
        <Loader2 size={32} className="animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto mt-8 pl-4 pr-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* COLONNE GAUCHE : PROFIL CARD */}
        <div className="col-span-1 lg:col-span-4">
          <div className="bg-[#111] border border-[#222] rounded-3xl p-8 flex flex-col items-center text-center">
            <div className="w-32 h-32 bg-[#222] rounded-full flex items-center justify-center text-white/20 border border-[#333] overflow-hidden mb-6 shadow-2xl">
              {user.photoURL && !imageError ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "Avatar"}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                />
              ) : (
                <User size={48} />
              )}
            </div>

            <h2 className="text-2xl font-bold text-white mb-1">{user.displayName || "Utilisateur"}</h2>
            <p className="text-zinc-500 text-sm">{user.email}</p>

            {savedProProfile.roles.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 mt-4">
                {savedProProfile.roles.map((role) => (
                  <span
                    key={role}
                    className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-zinc-300 font-medium"
                  >
                    {role}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* COLONNE DROITE : FORMULAIRES */}
        <div className="col-span-1 lg:col-span-8 space-y-6">

          <div className="bg-[#111] border border-[#222] rounded-3xl p-8">
            <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
              <User size={20} className="text-zinc-500" /> Informations personnelles
            </h3>

            <div className="space-y-8">
              {/* CHAMP PSEUDONYME */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">
                  Pseudonyme
                </label>
                {isEditingPseudo ? (
                  <div className="w-full bg-white/5 border border-white/20 rounded-xl py-2 pl-4 pr-2 flex items-center gap-2 transition-all">
                    <input
                      type="text"
                      value={pseudo}
                      autoFocus
                      onChange={(e) => setPseudo(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSavePseudo();
                        if (e.key === "Escape") handleCancelEdit();
                      }}
                      className="flex-1 bg-transparent py-1 text-white focus:outline-none"
                      placeholder="Votre nom d'artiste"
                    />
                    <button
                      type="button"
                      onClick={handleSavePseudo}
                      disabled={isSaving || !pseudo.trim() || pseudo.trim() === (user.displayName || "")}
                      className="p-1.5 rounded-lg bg-white text-black hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      title="Enregistrer"
                    >
                      {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      disabled={isSaving}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                      title="Annuler"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="w-full bg-black/20 border border-[#333] rounded-xl py-3 px-4 text-zinc-400 flex items-center justify-between">
                    <span>{user.displayName || "Utilisateur"}</span>
                    <button
                      type="button"
                      onClick={() => setIsEditingPseudo(true)}
                      className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
                      title="Modifier le pseudonyme"
                    >
                      <Pencil size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* EMAIL */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">
                  Adresse Email
                </label>
                <div className="w-full bg-black/20 border border-[#333] rounded-xl py-3 px-4 text-zinc-400 cursor-not-allowed">
                  {user.email}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#111] border border-[#222] rounded-3xl p-8">
            <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
              <Briefcase size={20} className="text-zinc-500" /> Profil professionnel
            </h3>

            <form onSubmit={handleSaveProProfile} className="space-y-6">
              {/* MÉTIERS */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest block">
                  Métiers
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {AVAILABLE_ROLES.map(({ id, label, icon: Icon }) => {
                    const isSelected = roles.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleRole(id)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-white text-black border-white font-semibold"
                            : "bg-black/20 text-zinc-400 border-[#333] hover:text-white hover:border-white/20"
                        }`}
                      >
                        <Icon size={15} />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* LABEL & STUDIO */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">
                    Label
                  </label>
                  <input
                    type="text"
                    value={labelName}
                    onChange={(e) => {
                      setLabelName(e.target.value);
                      setProSuccess(null);
                      setProError(null);
                    }}
                    className="w-full bg-black/20 border border-[#333] rounded-xl py-3 px-4 text-white placeholder-zinc-600 focus:bg-white/5 focus:border-white/20 focus:outline-none transition-all"
                    placeholder="Ex: Indépendant, nom du label..."
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">
                    Studio
                  </label>
                  <input
                    type="text"
                    value={studioName}
                    onChange={(e) => {
                      setStudioName(e.target.value);
                      setProSuccess(null);
                      setProError(null);
                    }}
                    className="w-full bg-black/20 border border-[#333] rounded-xl py-3 px-4 text-white placeholder-zinc-600 focus:bg-white/5 focus:border-white/20 focus:outline-none transition-all"
                    placeholder="Ex: Nom du studio..."
                  />
                </div>
              </div>

              {proError && (
                <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{proError}</span>
                </div>
              )}

              {proSuccess && (
                <div className="flex items-center gap-2 text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>{proSuccess}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSavingPro || !hasProChanges}
                  className="px-6 py-3 bg-white text-black rounded-xl text-sm font-bold hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 cursor-pointer"
                >
                  {isSavingPro ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  <span>Enregistrer</span>
                </button>
              </div>
            </form>
          </div>

          <div className="bg-[#111] border border-[#222] rounded-3xl p-8">
            <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
              <Lock size={20} className="text-zinc-500" /> Mot de passe
            </h3>

            {hasPasswordProvider ? (
              <form onSubmit={handleUpdatePassword} className="space-y-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">
                    Mot de passe actuel
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full bg-black/20 border border-[#333] rounded-xl py-3 pl-4 pr-11 text-white focus:bg-white/5 focus:border-white/20 focus:outline-none transition-all"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword((prev) => !prev)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors cursor-pointer"
                    >
                      {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">
                      Nouveau mot de passe
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-black/20 border border-[#333] rounded-xl py-3 pl-4 pr-11 text-white focus:bg-white/5 focus:border-white/20 focus:outline-none transition-all"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors cursor-pointer"
                      >
                        {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">
                      Confirmer le mot de passe
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-black/20 border border-[#333] rounded-xl py-3 pl-4 pr-11 text-white focus:bg-white/5 focus:border-white/20 focus:outline-none transition-all"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors cursor-pointer"
                      >
                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>

                {passwordError && (
                  <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{passwordError}</span>
                  </div>
                )}

                {passwordSuccess && (
                  <div className="flex items-center gap-2 text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3">
                    <CheckCircle2 size={16} className="shrink-0" />
                    <span>{passwordSuccess}</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isUpdatingPassword || !currentPassword || !newPassword || !confirmPassword}
                    className="px-6 py-3 bg-white text-black rounded-xl text-sm font-bold hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    {isUpdatingPassword ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
                    <span>Mettre à jour le mot de passe</span>
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-sm text-zinc-400">
                Votre compte est connecté via Google. La gestion de votre mot de passe s&apos;effectue directement depuis votre compte Google.
              </p>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
