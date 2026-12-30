"use client";

import React, { useState, useEffect } from "react";
import { collection, getDocs, doc, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { sendCampaign, saveGroupAction, deleteGroupAction, getGroupsAction } from "./actions";
import { Mail, Loader2, CheckCircle2, AlertTriangle, Users, FileCode2, Save, Trash2, ChevronDown, X, Settings2 } from "lucide-react";

type AudienceMode = "all" | "group" | "manual";

export default function EmailingAdminPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  
  // Audience states
  const [audienceMode, setAudienceMode] = useState<AudienceMode>("all");
  const [isAudienceModalOpen, setIsAudienceModalOpen] = useState(false);
  
  // Group states
  const [groups, setGroups] = useState<any[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [newGroupName, setNewGroupName] = useState("");
  const [isSavingGroup, setIsSavingGroup] = useState(false);
  const [showGroupInput, setShowGroupInput] = useState(false);

  // Manual selection
  const [manualSelectedEmails, setManualSelectedEmails] = useState<string[]>([]);

  // Email content
  const [subject, setSubject] = useState("");
  const [htmlContent, setHtmlContent] = useState("");
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  
  // Send state
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const usersSnap = await getDocs(collection(db, "users"));
        const usersList: any[] = [];
        usersSnap.forEach((doc) => {
          const data = doc.data();
          if (data.email && !data.emailOptOut) {
            usersList.push({ id: doc.id, email: data.email, displayName: data.displayName || "Sans nom" });
          }
        });
        setUsers(usersList);

        const groupsList = await getGroupsAction();
        setGroups(groupsList);
      } catch (error) {
        console.error("Erreur:", error);
      } finally {
        setLoadingUsers(false);
      }
    }
    fetchData();
  }, []);

  // -- Audience Calculation --
  const getFinalRecipients = () => {
    if (audienceMode === "all") {
      return users;
    } else if (audienceMode === "group") {
      const g = groups.find(g => g.id === selectedGroupId);
      if (!g) return [];
      return users.filter(u => g.emails.includes(u.email));
    } else {
      return users.filter(u => manualSelectedEmails.includes(u.email));
    }
  };

  const finalRecipients = getFinalRecipients();

  // -- Handlers --
  const handleSelectAllManual = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setManualSelectedEmails(users.map(u => u.email));
    } else {
      setManualSelectedEmails([]);
    }
  };

  const handleSelectUserManual = (email: string) => {
    if (manualSelectedEmails.includes(email)) {
      setManualSelectedEmails(manualSelectedEmails.filter(e => e !== email));
    } else {
      setManualSelectedEmails([...manualSelectedEmails, email]);
    }
  };

  const handleSaveGroup = async () => {
    if (!newGroupName.trim() || manualSelectedEmails.length === 0) return;
    setIsSavingGroup(true);
    try {
      const groupId = newGroupName.toLowerCase().replace(/[^a-z0-9]/g, '-');
      await saveGroupAction(groupId, newGroupName, manualSelectedEmails);
      
      setGroups([...groups.filter(g => g.id !== groupId), { id: groupId, name: newGroupName, emails: manualSelectedEmails }]);
      setSelectedGroupId(groupId);
      setAudienceMode("group"); 
      setNewGroupName("");
      setShowGroupInput(false);
    } catch (error) {
      console.error(error);
      alert("Erreur lors de la sauvegarde du groupe.");
    } finally {
      setIsSavingGroup(false);
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (!confirm("Voulez-vous vraiment supprimer ce groupe ?")) return;
    try {
      await deleteGroupAction(groupId);
      
      setGroups(groups.filter(g => g.id !== groupId));
      if (selectedGroupId === groupId) {
        setAudienceMode("all");
        setSelectedGroupId("");
      }
    } catch (error) {
      console.error(error);
      alert("Erreur lors de la suppression.");
    }
  };

  const handleSend = async () => {
    setMessage(null);
    if (finalRecipients.length === 0) {
      setMessage({ type: "error", text: "Veuillez sélectionner au moins un destinataire." });
      return;
    }
    if (!subject.trim() || !htmlContent.trim()) {
      setMessage({ type: "error", text: "Le sujet et le contenu HTML sont obligatoires." });
      return;
    }

    setIsSending(true);
    try {
      const recipientsData = finalRecipients.map((u) => ({ id: u.id, email: u.email, displayName: u.displayName }));
      const result = await sendCampaign(recipientsData, subject, htmlContent);
      setMessage({ type: "success", text: result.message });
      // Reset form
      setSubject("");
      setHtmlContent("");
      setManualSelectedEmails([]);
      setAudienceMode("all");
      setSelectedGroupId("");
      setIsPreviewMode(false);
    } catch (error: any) {
      setMessage({ type: "error", text: error.message || "Une erreur est survenue lors de l'envoi." });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <div className="p-8 max-w-7xl mx-auto space-y-8 text-white bg-[#0a0a0c]">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Mail className="text-indigo-500" /> Campagnes Email
          </h1>
          <p className="text-zinc-400 mt-2">Envoyez des communications ciblées aux utilisateurs de la plateforme.</p>
        </div>

        {message && (
          <div className={`p-4 rounded-xl flex items-center gap-3 ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
            {message.type === 'success' ? <CheckCircle2 /> : <AlertTriangle />}
            <p>{message.text}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne Gauche: Audience (Résumé & Liste) */}
          <div className="flex flex-col gap-6 lg:max-h-[700px]">
            {/* Bloc Résumé */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col items-center justify-center text-center shrink-0">
              <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4">
                <Users size={32} className="text-indigo-500" />
              </div>
              <h2 className="text-xl font-bold mb-1">Audience</h2>
              
              <div className="text-sm text-zinc-400 mb-6">
                {loadingUsers ? (
                  <Loader2 className="animate-spin mx-auto mt-2" size={20} />
                ) : (
                  <>
                    {audienceMode === "all" && <p>Tous les utilisateurs</p>}
                    {audienceMode === "group" && <p>Groupe : <strong className="text-zinc-200">{groups.find(g => g.id === selectedGroupId)?.name || "Introuvable"}</strong></p>}
                    {audienceMode === "manual" && <p>Sélection manuelle</p>}
                    <p className="mt-1"><strong className="text-indigo-400 text-lg">{finalRecipients.length}</strong> destinataires</p>
                  </>
                )}
              </div>
              
              <button 
                onClick={() => setIsAudienceModalOpen(true)}
                disabled={loadingUsers}
                className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Settings2 size={16} /> Configurer l'audience
              </button>
            </div>

            {/* Bloc Liste (Aperçu) */}
            {!loadingUsers && finalRecipients.length > 0 && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col flex-1 min-h-0 overflow-hidden">
                <h3 className="text-xs font-bold text-zinc-500 mb-4 uppercase tracking-wider shrink-0 flex items-center gap-2">
                  <Users size={14} /> Liste des destinataires ({finalRecipients.length})
                </h3>
                <div className="overflow-y-auto pr-2 space-y-1 flex-1 min-h-0">
                  {finalRecipients.map((user) => (
                    <div key={user.id} className="p-2 hover:bg-zinc-800/50 rounded-lg flex flex-col gap-0.5 border border-transparent hover:border-zinc-800 transition-colors">
                      <span className="truncate font-medium text-zinc-200 text-sm">{user.displayName}</span>
                      <span className="truncate text-zinc-500 text-xs">{user.email}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Colonne Centrale & Droite: Contenu et Envoi */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
              <h2 className="text-xl font-bold flex items-center gap-2 mb-2">
                <FileCode2 className="text-zinc-400" size={20} /> Contenu de l'email
              </h2>
              <p className="text-sm text-zinc-400 mb-6 bg-zinc-800/50 p-3 rounded-xl">
                💡 <strong className="text-white">Personnalisation :</strong> Vous pouvez insérer <code className="text-indigo-400 font-bold px-1">{"{{prenom}}"}</code> (prénom), <code className="text-indigo-400 font-bold px-1">{"{{name}}"}</code> (nom complet) et <code className="text-indigo-400 font-bold px-1">{"{{unsubscribe_url}}"}</code> (lien de désinscription sécurisé). Ils seront automatiquement remplacés lors de l'envoi.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Sujet de l'email</label>
                  <input 
                    type="text" 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ex: Nouveautés sur Rawdio !"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-zinc-700 transition"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-zinc-400">Code HTML</label>
                    <button 
                      onClick={() => setIsPreviewMode(!isPreviewMode)}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-medium cursor-pointer"
                    >
                      {isPreviewMode ? "Éditer le code" : "Aperçu du rendu"}
                    </button>
                  </div>
                  
                  {isPreviewMode ? (
                    <div className="w-full h-96 bg-white rounded-xl border border-zinc-800 overflow-y-auto p-4 text-black">
                      {htmlContent ? (
                        <div
                          dangerouslySetInnerHTML={{
                            __html: htmlContent
                              .replace(/{{prenom}}/g, "Prénom")
                              .replace(/{{name}}/g, "Prénom Nom")
                              .replace(/{{unsubscribe_url}}/g, "https://rawdio.fr/unsubscribe"),
                          }}
                        />
                      ) : (
                        <p className="text-gray-400 text-center mt-10">Aucun code HTML à afficher.</p>
                      )}
                    </div>
                  ) : (
                    <textarea 
                      value={htmlContent}
                      onChange={(e) => setHtmlContent(e.target.value)}
                      placeholder="<!DOCTYPE html>..."
                      className="w-full h-96 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-zinc-700 transition resize-y"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Bouton d'envoi */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex items-center justify-between">
              <div>
                <p className="font-bold">Prêt à envoyer ?</p>
                <p className="text-sm text-zinc-500">Expéditeur: contact@rawdio.fr</p>
              </div>
              
              <button
                onClick={handleSend}
                disabled={isSending || finalRecipients.length === 0 || !subject || !htmlContent}
                className="px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
              >
                {isSending ? <><Loader2 size={18} className="animate-spin" /> Envoi en cours...</> : <><Mail size={18} /> Envoyer la campagne</>}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* --- AUDIENCE MODAL --- */}
      {isAudienceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900 shrink-0">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Users size={18} className="text-indigo-400" />
                Configuration de l'audience
              </h3>
              <button onClick={() => setIsAudienceModalOpen(false)} className="text-zinc-500 hover:text-white transition-colors cursor-pointer p-1 rounded-md hover:bg-zinc-800">
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1">
              
              {/* Tab Selector */}
              <div className="flex bg-zinc-950 p-1 rounded-xl mb-6 border border-zinc-800">
                <button
                  onClick={() => setAudienceMode("all")}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${audienceMode === "all" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"}`}
                >
                  Tous
                </button>
                <button
                  onClick={() => {
                    setAudienceMode("group");
                    if (!selectedGroupId && groups.length > 0) setSelectedGroupId(groups[0].id);
                  }}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${audienceMode === "group" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"}`}
                >
                  Groupes
                </button>
                <button
                  onClick={() => setAudienceMode("manual")}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${audienceMode === "manual" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"}`}
                >
                  Sélection libre
                </button>
              </div>

              {/* Tab Content: ALL */}
              {audienceMode === "all" && (
                <div className="text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center mx-auto">
                    <Users size={32} className="text-indigo-500" />
                  </div>
                  <div>
                    <p className="text-lg font-bold">Base complète</p>
                    <p className="text-zinc-400">L'email sera envoyé à la totalité des utilisateurs enregistrés.</p>
                  </div>
                  <p className="text-indigo-400 font-bold text-xl">{users.length} destinataires</p>
                </div>
              )}

              {/* Tab Content: GROUP */}
              {audienceMode === "group" && (
                <div className="space-y-6">
                  {groups.length === 0 ? (
                    <div className="text-center py-12 text-zinc-500">
                      <p>Aucun groupe sauvegardé pour le moment.</p>
                      <p className="text-sm mt-1">Créez-en un depuis l'onglet "Sélection libre".</p>
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-zinc-400 mb-2">Choisir un groupe</label>
                        <div className="relative">
                          <select
                            value={selectedGroupId}
                            onChange={(e) => setSelectedGroupId(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-4 pr-10 py-3 text-sm text-white appearance-none focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                          >
                            <option value="" disabled>-- Sélectionnez un groupe --</option>
                            {groups.map(g => (
                              <option key={g.id} value={g.id}>{g.name} ({g.emails?.length || 0} membres)</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
                        </div>
                      </div>

                      {selectedGroupId && (
                        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex justify-between items-center">
                          <div>
                            <p className="font-bold">{groups.find(g => g.id === selectedGroupId)?.name}</p>
                            <p className="text-sm text-zinc-400">{groups.find(g => g.id === selectedGroupId)?.emails.length} destinataires</p>
                          </div>
                          <button 
                            onClick={() => handleDeleteGroup(selectedGroupId)}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 size={16} /> Supprimer le groupe
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Tab Content: MANUAL */}
              {audienceMode === "manual" && (
                <div className="flex flex-col h-[50vh]">
                  <div className="flex justify-between items-center mb-4 pb-4 border-b border-zinc-800 shrink-0">
                    <div>
                      <span className="text-sm text-zinc-400 block">Base de données</span>
                      <span className="text-indigo-400 font-bold text-sm">{manualSelectedEmails.length} cochés</span>
                    </div>
                    <label className="flex items-center gap-2 text-sm cursor-pointer hover:text-indigo-400">
                      <input 
                        type="checkbox" 
                        className="rounded border-zinc-700 bg-zinc-800 text-indigo-500"
                        checked={manualSelectedEmails.length === users.length && users.length > 0}
                        onChange={handleSelectAllManual}
                      />
                      Tout cocher
                    </label>
                  </div>
                  
                  <div className="overflow-y-auto pr-2 space-y-2 flex-1 min-h-0 bg-zinc-950/50 p-2 rounded-xl border border-zinc-800">
                    {users.map((user) => (
                      <label key={user.id} className="flex items-center gap-3 p-2 hover:bg-zinc-800/80 rounded-lg cursor-pointer transition-colors border border-transparent hover:border-zinc-700">
                        <input 
                          type="checkbox"
                          className="rounded border-zinc-700 bg-zinc-800 text-indigo-500 shrink-0"
                          checked={manualSelectedEmails.includes(user.email)}
                          onChange={() => handleSelectUserManual(user.email)}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate text-zinc-200">{user.displayName}</p>
                          <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                        </div>
                      </label>
                    ))}
                  </div>

                  {/* Save Group Action */}
                  <div className="mt-4 pt-4 border-t border-zinc-800 shrink-0">
                    {!showGroupInput ? (
                      <button 
                        onClick={() => setShowGroupInput(true)}
                        disabled={manualSelectedEmails.length === 0}
                        className="text-sm text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed w-full justify-center py-2 border border-indigo-500/20 rounded-xl hover:bg-indigo-500/10 transition-colors"
                      >
                        <Save size={16} /> Sauvegarder cette sélection comme groupe
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 animate-in fade-in-0 slide-in-from-bottom-2">
                        <input 
                          type="text" 
                          value={newGroupName}
                          onChange={e => setNewGroupName(e.target.value)}
                          placeholder="Nom du groupe (ex: Beta Testeurs)..."
                          className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
                          autoFocus
                        />
                        <button 
                          onClick={handleSaveGroup} 
                          disabled={isSavingGroup || !newGroupName}
                          className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {isSavingGroup ? <Loader2 size={16} className="animate-spin" /> : 'Enregistrer'}
                        </button>
                        <button onClick={() => setShowGroupInput(false)} className="text-sm text-zinc-500 hover:text-zinc-300 cursor-pointer px-2">Annuler</button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-zinc-800 bg-zinc-900 shrink-0 flex justify-end">
               <button 
                  onClick={() => setIsAudienceModalOpen(false)}
                  className="px-6 py-2 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-colors cursor-pointer"
                >
                  Valider
                </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
