"use server";

import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

function getFirebaseAdmin() {
  if (getApps().length === 0) {
    const serviceAccount = require('@/functions/serviceAccountKey.json');
    initializeApp({
      credential: cert(serviceAccount)
    });
  }
}

export async function verifyInvite(trackId: string, token: string, email: string) {
  try {
    getFirebaseAdmin();
    const db = getFirestore();
    
    const trackRef = db.collection('tracks').doc(trackId);
    const doc = await trackRef.get();
    
    if (!doc.exists) {
      return { error: "Ce morceau n'existe plus." };
    }
    
    const data = doc.data();
    if (!data) return { error: "Données introuvables." };

    const pendingCollaborators = data.pendingCollaborators || [];
    const inviteMatch = pendingCollaborators.find((p: any) => p.email === email && p.token === token);
    
    if (!inviteMatch) {
      if (data.sharedWith?.includes(email)) {
        return { success: true, alreadyAccepted: true, title: data.title, interprete: data.interprete };
      }
      return { error: "Cette invitation a expiré, est invalide, ou a été annulée." };
    }
    
    return { 
      success: true, 
      track: { title: data.title, interprete: data.interprete, id: trackId },
      inviteMatch 
    };
  } catch (error: any) {
    console.error("verifyInvite error", error);
    return { error: "Erreur serveur : " + error.message };
  }
}

export async function acceptInvite(trackId: string, inviteMatch: any, userEmail: string) {
  try {
    getFirebaseAdmin();
    const db = getFirestore();
    const trackRef = db.collection('tracks').doc(trackId);
    
    await trackRef.update({
      pendingCollaborators: FieldValue.arrayRemove(inviteMatch),
      sharedWith: FieldValue.arrayUnion(userEmail)
    });
    
    return { success: true };
  } catch (error: any) {
    console.error("acceptInvite error", error);
    return { error: "Erreur lors de l'acceptation : " + error.message };
  }
}

export async function declineInvite(trackId: string, inviteMatch: any) {
  try {
    getFirebaseAdmin();
    const db = getFirestore();
    const trackRef = db.collection('tracks').doc(trackId);
    
    await trackRef.update({
      pendingCollaborators: FieldValue.arrayRemove(inviteMatch)
    });
    
    return { success: true };
  } catch (error: any) {
    console.error("declineInvite error", error);
    return { error: "Erreur lors du refus : " + error.message };
  }
}
