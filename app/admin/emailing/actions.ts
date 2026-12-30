"use server";

import { Resend } from 'resend';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';
import { buildUnsubscribePageUrl, buildOneClickUnsubscribeApiUrl } from '@/lib/unsubscribeToken';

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

export async function sendCampaign(recipients: {id?: string, email: string, displayName: string}[], subject: string, htmlContent: string) {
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
    getFirebaseAdmin();
    const db = getFirestore();

    // Vérification serveur des désabonnés (sécurité supplémentaire) + résolution des UIDs
    const usersSnap = await db.collection('users').get();
    const userByEmail = new Map<string, { id: string; emailOptOut: boolean }>();
    usersSnap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.email) {
        userByEmail.set(String(data.email).toLowerCase().trim(), {
          id: docSnap.id,
          emailOptOut: Boolean(data.emailOptOut),
        });
      }
    });

    const eligibleRecipients = recipients.filter((recipient) => {
      const info = userByEmail.get(recipient.email.toLowerCase().trim());
      return !info?.emailOptOut;
    });

    if (eligibleRecipients.length === 0) {
      throw new Error("Tous les destinataires sélectionnés se sont désinscrits des emails.");
    }

    const emailsToSend = eligibleRecipients.map((user) => {
      const prenom = user.displayName ? user.displayName.split(" ")[0] : "Artiste";
      const fullName = user.displayName || "Artiste";
      const userRecord = userByEmail.get(user.email.toLowerCase().trim());
      const uid = user.id || userRecord?.id || user.email.toLowerCase().trim();

      const unsubscribePageUrl = buildUnsubscribePageUrl(uid, user.email);
      const oneClickApiUrl = buildOneClickUnsubscribeApiUrl(uid, user.email);

      // Remplace dynamiquement les variables dans le sujet et le HTML
      const personalizedSubject = subject
        .replace(/{{prenom}}/g, prenom)
        .replace(/{{name}}/g, fullName);
      const personalizedHtml = htmlContent
        .replace(/{{prenom}}/g, prenom)
        .replace(/{{name}}/g, fullName)
        .replace(/{{unsubscribe_url}}/g, unsubscribePageUrl);

      return {
        from: 'Rawdio <contact@rawdio.fr>',
        to: [user.email],
        subject: personalizedSubject,
        html: personalizedHtml,
        headers: {
          'List-Unsubscribe': `<${oneClickApiUrl}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      };
    });

    // Resend batch API limite à 100 emails par appel : on découpe automatiquement par lots de 100
    const BATCH_SIZE = 100;
    for (let i = 0; i < emailsToSend.length; i += BATCH_SIZE) {
      const chunk = emailsToSend.slice(i, i + BATCH_SIZE);
      const { error } = await resend.batch.send(chunk);
      if (error) {
        throw new Error(error.message);
      }
    }

    // Sauvegarder la campagne dans Firestore
    try {
      await db.collection('email_campaigns').add({
        subject,
        htmlContent,
        recipientsCount: eligibleRecipients.length,
        date: new Date().toISOString(),
        status: 'sent'
      });
    } catch (dbError) {
      console.error("Erreur lors de la sauvegarde de l'historique :", dbError);
    }

    const skippedCount = recipients.length - eligibleRecipients.length;
    const skippedNote = skippedCount > 0 ? ` (${skippedCount} désinscrit(s) exclu(s))` : "";
    return { success: true, message: `Campagne envoyée avec succès à ${eligibleRecipients.length} destinataire(s)${skippedNote}.` };
  } catch (error: any) {
    console.error("Erreur lors de l'envoi de la campagne:", error);
    throw new Error(error.message || "Erreur lors de l'envoi de la campagne.");
  }
}
