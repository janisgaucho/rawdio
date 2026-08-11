"use client";

import React, { useState, useEffect } from "react";
import { getCampaignsHistoryAction } from "../actions";
import { BarChart3, Mail, Users, Calendar, Loader2 } from "lucide-react";

export default function EmailingHistoryPage() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCampaigns() {
      try {
        const list = await getCampaignsHistoryAction();
        setCampaigns(list);
      } catch (error) {
        console.error("Erreur lors de la récupération de l'historique:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchCampaigns();
  }, []);

  const totalCampaigns = campaigns.length;
  const totalEmailsSent = campaigns.reduce((acc, c) => acc + (c.recipientsCount || 0), 0);
  const avgEmailsPerCampaign = totalCampaigns > 0 ? Math.round(totalEmailsSent / totalCampaigns) : 0;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 text-white bg-[#0a0a0c]">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <BarChart3 className="text-indigo-500" /> Historique & Statistiques
        </h1>
        <p className="text-zinc-400 mt-2">Suivez les performances de vos envois de mails.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-indigo-500" size={32} /></div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
              <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4">
                <BarChart3 size={24} className="text-indigo-500" />
              </div>
              <p className="text-sm text-zinc-400 mb-1">Total des campagnes</p>
              <p className="text-3xl font-bold">{totalCampaigns}</p>
            </div>
            
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
              <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4">
                <Mail size={24} className="text-indigo-500" />
              </div>
              <p className="text-sm text-zinc-400 mb-1">Emails distribués</p>
              <p className="text-3xl font-bold">{totalEmailsSent}</p>
            </div>
            
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
              <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4">
                <Users size={24} className="text-indigo-500" />
              </div>
              <p className="text-sm text-zinc-400 mb-1">Moyenne par campagne</p>
              <p className="text-3xl font-bold">{avgEmailsPerCampaign} <span className="text-lg font-normal text-zinc-500">destinataires</span></p>
            </div>
          </div>

          {/* History List */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900">
              <h2 className="font-bold">Campagnes envoyées</h2>
            </div>
            <div className="divide-y divide-zinc-800/50">
              {campaigns.length === 0 ? (
                <div className="p-8 text-center text-zinc-500">Aucune campagne n'a encore été envoyée.</div>
              ) : (
                campaigns.map((camp) => (
                  <div key={camp.id} className="p-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center hover:bg-zinc-800/30 transition-colors">
                    <div>
                      <h3 className="font-bold text-lg text-zinc-200 mb-1">{camp.subject}</h3>
                      <div className="flex items-center gap-4 text-sm text-zinc-500">
                        <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(camp.date).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                        <span className="flex items-center gap-1"><Users size={14} /> {camp.recipientsCount} destinataires</span>
                      </div>
                    </div>
                    <div>
                      <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-xs font-medium border border-green-500/20">
                        {camp.status === 'sent' ? 'Envoyé' : camp.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
