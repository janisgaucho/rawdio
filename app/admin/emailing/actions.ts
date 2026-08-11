"use server";

import { Resend } from 'resend';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';

const resend = new Resend(process.env.RESEND_API_KEY);

function getFirebaseAdmin() {
  if (getApps().length === 0) {
    let serviceAccount;
    
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    } else {
      const serviceAccountPath = path.join(process.cwd(), 'functions', 'serviceAccountKey.json');
      serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
    }

    initializeApp({
      credential: cert(serviceAccount)
    });
  }
}

export async function saveGroupAction(groupId: string, name: string, emails: string[]) {
  try {
    getFirebaseAdmin();
    const db = getFirestore();
    await db.collection('email_groups').doc(groupId).set({ name, emails });
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message);
  }
}

export async function getGroupsAction() {
  try {
    getFirebaseAdmin();
    const db = getFirestore();
    const snapshot = await db.collection('email_groups').get();
    const groups: any[] = [];
    snapshot.forEach(doc => {
      groups.push({ id: doc.id, ...doc.data() });
    });
    return groups;
  } catch (error: any) {
    throw new Error(error.message);
  }
}

export async function deleteGroupAction(groupId: string) {
  try {
    getFirebaseAdmin();
    const db = getFirestore();
    await db.collection('email_groups').doc(groupId).delete();
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message);
  }
}

export async function getCampaignsHistoryAction() {
  try {
    getFirebaseAdmin();
    const db = getFirestore();
    const snapshot = await db.collection('email_campaigns').orderBy('date', 'desc').get();
    const campaigns: any[] = [];
    snapshot.forEach(doc => {
      campaigns.push({ id: doc.id, ...doc.data() });
    });
    return campaigns;
  } catch (error: any) {
    throw new Error(error.message);
  }
}

export async function sendCampaign(recipients: {email: string, displayName: string}[], subject: string, htmlContent: string) {
  if (!recipients || recipients.length === 0) {
    throw new Error("Aucun destinataire sélectionné.");
  }
  if (!subject) {
    throw new Error("Le sujet est vide.");
  }
  if (!htmlContent) {
    throw new Error("Le contenu HTML est vide.");
  }

  try {
    const emailsToSend = recipients.map((user) => {
      // Extrait le prénom (le premier mot du displayName) ou utilise "Artiste" par défaut
      const prenom = user.displayName ? user.displayName.split(" ")[0] : "Artiste";
      const fullName = user.displayName || "Artiste";

      // Remplace dynamiquement les variables dans le sujet et le HTML
      const personalizedSubject = subject.replace(/{{prenom}}/g, prenom).replace(/{{name}}/g, fullName);
      const personalizedHtml = htmlContent.replace(/{{prenom}}/g, prenom).replace(/{{name}}/g, fullName);

      return {
        from: 'Rawdio <contact@rawdio.fr>',
        to: [user.email],
        subject: personalizedSubject,
        html: personalizedHtml,
      };
    });
    
    // Resend batch API allows sending multiple emails in one API call
    const { data, error } = await resend.batch.send(emailsToSend);
    
    if (error) {
      throw new Error(error.message);
    }
    
    // Sauvegarder la campagne dans Firestore
    try {
      getFirebaseAdmin();
      const db = getFirestore();
      await db.collection('email_campaigns').add({
        subject,
        htmlContent,
        recipientsCount: recipients.length,
        date: new Date().toISOString(),
        status: 'sent'
      });
    } catch (dbError) {
      console.error("Erreur lors de la sauvegarde de l'historique :", dbError);
      // On ne throw pas pour ne pas bloquer si l'envoi a réussi
    }
    
    return { success: true, message: `Campagne envoyée avec succès à ${recipients.length} destinataire(s).` };
  } catch (error: any) {
    console.error("Erreur lors de l'envoi de la campagne:", error);
    throw new Error(error.message || "Erreur lors de l'envoi de la campagne.");
  }
}
