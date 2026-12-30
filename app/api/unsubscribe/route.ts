import { NextRequest, NextResponse } from "next/server";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";
import path from "path";
import { verifyUnsubscribeToken } from "@/lib/unsubscribeToken";

function getFirebaseAdmin() {
  if (getApps().length === 0) {
    let serviceAccount;
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    } else {
      const serviceAccountPath = path.join(process.cwd(), "functions", "serviceAccountKey.json");
      serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
    }
    initializeApp({
      credential: cert(serviceAccount),
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    let uid = searchParams.get("uid") || "";
    let email = searchParams.get("email") || "";
    let token = searchParams.get("token") || "";
    let action: "unsubscribe" | "resubscribe" = "unsubscribe";

    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const body = await request.json().catch(() => ({}));
      uid = body.uid || uid;
      email = body.email || email;
      token = body.token || token;
      if (body.action === "resubscribe") {
        action = "resubscribe";
      }
    }

    if (!verifyUnsubscribeToken(uid, email, token)) {
      return NextResponse.json(
        { error: "Lien de désinscription invalide ou expiré." },
        { status: 400 }
      );
    }

    getFirebaseAdmin();
    const db = getFirestore();
    const isOptOut = action === "unsubscribe";

    await db.collection("users").doc(uid).set(
      {
        emailOptOut: isOptOut,
        emailOptOutAt: isOptOut ? new Date().toISOString() : null,
      },
      { merge: true }
    );

    return NextResponse.json({
      success: true,
      emailOptOut: isOptOut,
    });
  } catch (error) {
    console.error("Erreur API unsubscribe:", error);
    return NextResponse.json(
      { error: "Une erreur est survenue lors du traitement de votre demande." },
      { status: 500 }
    );
  }
}

