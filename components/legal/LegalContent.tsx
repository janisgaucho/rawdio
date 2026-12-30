"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Scale, ShieldCheck, FileText } from "lucide-react";

type LegalTab = "mentions" | "confidentialite" | "cgu";

const TABS: { id: LegalTab; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { id: "mentions", label: "Mentions légales", icon: Scale },
  { id: "confidentialite", label: "Politique de confidentialité", icon: ShieldCheck },
  { id: "cgu", label: "Conditions d'utilisation (CGU)", icon: FileText },
];

function LegalContentInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tabParam = searchParams.get("tab");
  const activeTab: LegalTab =
    tabParam === "confidentialite" || tabParam === "cgu" ? tabParam : "mentions";

  const handleTabChange = (tab: LegalTab) => {
    router.replace(`/legal?tab=${tab}`, { scroll: false });
  };

  return (
    <div id="mentions-legales" className="text-zinc-400 max-w-5xl mx-auto px-4 md:px-8 py-12 md:py-16">
      <div className="mb-8 text-center md:text-left">
        <h1 className="text-3xl font-bold text-white mb-2">Informations légales</h1>
        <p className="text-sm text-zinc-500">
          Dernière mise à jour : décembre 2026 — Version bêta
        </p>
      </div>

      {/* Navigation par onglets */}
      <div className="flex flex-wrap gap-2 mb-10 border-b border-zinc-800 pb-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-white text-black font-semibold"
                  : "bg-[#111] text-zinc-400 border border-[#222] hover:text-white hover:border-zinc-700"
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ONGLET 1 : MENTIONS LÉGALES */}
      {activeTab === "mentions" && (
        <section className="space-y-8 text-sm leading-relaxed">
          <div>
            <h2 className="text-lg font-semibold text-white mb-2">1. Éditeur du site</h2>
            <p>
              Le site <strong className="text-zinc-200">Rawdio</strong> (accessible à l&apos;adresse{" "}
              <span className="text-zinc-200">rawdio.fr</span>) est édité à titre personnel et non professionnel par :
            </p>
            <p className="mt-2 text-zinc-300">
              Janis Botella<br />
              Email :{" "}
              <a href="mailto:botellajvnis@gmail.com" className="text-white underline hover:text-zinc-300">
                botellajvnis@gmail.com
              </a>
            </p>
            <p className="mt-2 text-xs text-zinc-500">
              Conformément à l&apos;article 6, III, 2° de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans
              l&apos;économie numérique (LCEN), l&apos;éditeur agissant à titre non professionnel a fait le choix de ne
              pas rendre publique son adresse postale personnelle. Ses coordonnées complètes ont été transmises de
              manière valide à l&apos;hébergeur.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">2. Hébergement et infrastructures techniques</h2>
            <p className="mb-3">
              Le fonctionnement de la plateforme Rawdio repose sur les prestataires d&apos;hébergement suivants :
            </p>
            <ul className="space-y-3 list-disc pl-5">
              <li>
                <strong className="text-zinc-200">Hébergement de l&apos;application web :</strong> Vercel Inc., 440 N
                Barranca Ave #4133, Covina, CA 91723, États-Unis —{" "}
                <a
                  href="https://vercel.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white underline hover:text-zinc-300"
                >
                  vercel.com
                </a>{" "}
                (contact : privacy@vercel.com).
              </li>
              <li>
                <strong className="text-zinc-200">Stockage des fichiers audio et pochettes :</strong> Cloudflare, Inc.
                (Cloudflare R2), 101 Townsend St, San Francisco, CA 94107, États-Unis —{" "}
                <a
                  href="https://www.cloudflare.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white underline hover:text-zinc-300"
                >
                  cloudflare.com
                </a>
                .
              </li>
              <li>
                <strong className="text-zinc-200">Authentification et base de données :</strong> Google LLC (Firebase
                Authentication &amp; Cloud Firestore), 1600 Amphitheatre Parkway, Mountain View, CA 94043, États-Unis —{" "}
                <a
                  href="https://firebase.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white underline hover:text-zinc-300"
                >
                  firebase.google.com
                </a>
                .
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">3. Propriété intellectuelle du site</h2>
            <p>
              La structure générale du site Rawdio, son code source, son interface graphique, son nom, son logo ainsi que
              l&apos;ensemble des textes et éléments créés par l&apos;éditeur sont la propriété exclusive de Janis
              Botella, sauf mentions contraires. Toute reproduction, représentation ou exploitation non autorisée est
              interdite au sens des articles L. 335-2 et suivants du Code de la propriété intellectuelle.
            </p>
            <p className="mt-2">
              Les fichiers audio, pochettes, métadonnées et contenus déposés par les utilisateurs demeurent la propriété
              exclusive de leurs auteurs ou ayants droit respectifs, dans les conditions précisées dans les{" "}
              <button
                type="button"
                onClick={() => handleTabChange("cgu")}
                className="text-white underline hover:text-zinc-300 cursor-pointer"
              >
                Conditions Générales d&apos;Utilisation
              </button>
              .
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">
              4. Signalement d&apos;un contenu illicite ou contrefaisant
            </h2>
            <p>
              Rawdio agit en qualité d&apos;hébergeur technique au sens de l&apos;article 6 de la LCEN et du Règlement
              européen sur les services numériques (DSA). Si vous constatez qu&apos;un contenu hébergé sur Rawdio porte
              atteinte à vos droits (notamment droits d&apos;auteur ou droits voisins) ou présente un caractère
              manifestement illicite, vous pouvez nous le signaler à{" "}
              <a href="mailto:botellajvnis@gmail.com" className="text-white underline hover:text-zinc-300">
                botellajvnis@gmail.com
              </a>{" "}
              ou via la page{" "}
              <Link href="/contact" className="text-white underline hover:text-zinc-300">
                Contact
              </Link>{" "}
              en précisant votre identité, l&apos;URL exacte du contenu concerné, les motifs du signalement et tout
              justificatif utile.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">5. Droit applicable</h2>
            <p>
              Les présentes mentions légales sont régies par le droit français. En cas de litige et à défaut de
              résolution amiable, les tribunaux français seront seuls compétents.
            </p>
          </div>
        </section>
      )}

      {/* ONGLET 2 : POLITIQUE DE CONFIDENTIALITÉ */}
      {activeTab === "confidentialite" && (
        <section className="space-y-8 text-sm leading-relaxed">
          <div>
            <h2 className="text-lg font-semibold text-white mb-2">1. Responsable du traitement</h2>
            <p>
              Rawdio s&apos;engage à ce que la collecte et le traitement de vos données personnelles soient conformes au
              Règlement Général sur la Protection des Données (RGPD — Règlement UE 2016/679) et à la loi Informatique et
              Libertés.
            </p>
            <p className="mt-2">
              Le responsable du traitement est <strong className="text-zinc-200">Janis Botella</strong>, joignable à
              l&apos;adresse{" "}
              <a href="mailto:botellajvnis@gmail.com" className="text-white underline hover:text-zinc-300">
                botellajvnis@gmail.com
              </a>
              .
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">2. Données personnelles collectées</h2>
            <p className="mb-3">
              Dans le cadre de l&apos;utilisation de Rawdio, nous collectons uniquement les données strictement
              nécessaires au fonctionnement du service :
            </p>
            <ul className="space-y-2 list-disc pl-5">
              <li>
                <strong className="text-zinc-200">Données de compte et de profil :</strong> adresse email, pseudonyme
                (nom d&apos;artiste), photo de profil (lors d&apos;une connexion via Google), identifiant technique
                unique (UID), dates de création du compte et de dernière connexion.
              </li>
              <li>
                <strong className="text-zinc-200">Contenus et données d&apos;usage :</strong> fichiers audio et
                pochettes uploadés, métadonnées musicales (titre, BPM, tonalité, crédits), commentaires, adresses email
                des collaborateurs invités sur un morceau, liens de partage publics et Fan Links (incluant un compteur
                global et anonyme de vues).
              </li>
              <li>
                <strong className="text-zinc-200">Données de contact :</strong> informations transmises volontairement
                via le formulaire de contact ou par email (nom, adresse email, objet, message).
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">3. Finalités et bases légales</h2>
            <ul className="space-y-2 list-disc pl-5">
              <li>
                <strong className="text-zinc-200">Exécution du service (article 6.1.b du RGPD) :</strong> création et
                authentification du compte, hébergement et lecture de vos fichiers audio, partage collaboratif par
                invitation, création et affichage de vos Fan Links.
              </li>
              <li>
                <strong className="text-zinc-200">Emails transactionnels et support (article 6.1.b / 6.1.f) :</strong>{" "}
                envoi des invitations de collaboration, emails de sécurité du compte (ex. réinitialisation de mot de
                passe) et réponses à vos demandes via la page Contact.
              </li>
              <li>
                <strong className="text-zinc-200">Communications produit / actualités (article 6.1.a / 6.1.f) :</strong>{" "}
                envoi ponctuel d&apos;informations liées aux évolutions de Rawdio, avec possibilité de vous opposer à
                tout moment en nous écrivant à{" "}
                <a href="mailto:botellajvnis@gmail.com" className="text-white underline hover:text-zinc-300">
                  botellajvnis@gmail.com
                </a>
                .
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">4. Sous-traitants et transferts hors UE</h2>
            <p className="mb-3">
              Vos données ne sont jamais vendues ni louées à des tiers. Elles sont uniquement traitées par les
              sous-traitants techniques indispensables au fonctionnement de Rawdio :
            </p>
            <ul className="space-y-2 list-disc pl-5">
              <li>
                <strong className="text-zinc-200">Vercel Inc.</strong> (États-Unis) : hébergement et diffusion de
                l&apos;application web.
              </li>
              <li>
                <strong className="text-zinc-200">Google LLC — Firebase Authentication &amp; Cloud Firestore</strong>{" "}
                (États-Unis) : authentification (email/mot de passe et Google OAuth) et base de données.
              </li>
              <li>
                <strong className="text-zinc-200">Cloudflare, Inc. — Cloudflare R2</strong> (États-Unis) : stockage
                des fichiers audio et des pochettes.
              </li>
              <li>
                <strong className="text-zinc-200">Resend, Inc.</strong> (États-Unis) : acheminement des emails
                transactionnels (invitations, contact) et communications produit.
              </li>
            </ul>
            <p className="mt-3 text-xs text-zinc-500">
              Certains de ces prestataires étant situés aux États-Unis, les transferts de données hors Union européenne
              sont encadrés par le cadre de protection des données UE–États-Unis (Data Privacy Framework) et/ou les
              Clauses Contractuelles Types (CCT) adoptées par la Commission européenne.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">5. Durée de conservation</h2>
            <ul className="space-y-2 list-disc pl-5">
              <li>
                <strong className="text-zinc-200">Données de compte et fichiers hébergés :</strong> conservés pendant
                toute la durée d&apos;activité de votre compte. En cas de suppression d&apos;un fichier ou de demande de
                suppression de compte, les données associées sont effacées dans un délai maximum de 30 jours, sauf
                obligation légale contraire.
              </li>
              <li>
                <strong className="text-zinc-200">Messages envoyés via le support / contact :</strong> conservés le
                temps nécessaire au traitement de votre demande, et au maximum 12 mois.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">6. Sécurité des données</h2>
            <p>
              Rawdio met en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos données :
              chiffrement des échanges (HTTPS/TLS), authentification sécurisée via Firebase Auth, séparation des accès
              par compte et stockage sécurisé des fichiers.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">7. Cookies et stockage local</h2>
            <p>
              Rawdio n&apos;utilise <strong className="text-zinc-200">aucun cookie publicitaire</strong> ni aucun outil
              de mesure d&apos;audience ou de pistage tiers (pas de Google Analytics, pas de pixel publicitaire).
            </p>
            <p className="mt-2">
              Seuls des mécanismes de stockage strictement nécessaires au fonctionnement du service sont utilisés
              (maintien de votre session d&apos;authentification Firebase et gestion technique de l&apos;interface).
              Conformément aux lignes directrices de la CNIL, ces traceurs strictement techniques sont exemptés de
              consentement préalable.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">8. Vos droits</h2>
            <p>
              Conformément au RGPD, vous disposez des droits suivants sur vos données personnelles : droit d&apos;accès,
              de rectification, d&apos;effacement (« droit à l&apos;oubli »), de limitation du traitement, de
              portabilité et droit d&apos;opposition (notamment à la réception de communications par email).
            </p>
            <p className="mt-2">
              Pour exercer vos droits ou demander la suppression complète de votre compte et de vos fichiers, écrivez à{" "}
              <a href="mailto:botellajvnis@gmail.com" className="text-white underline hover:text-zinc-300">
                botellajvnis@gmail.com
              </a>
              . Nous vous répondrons dans un délai maximum d&apos;un mois. Si vous estimez que vos droits ne sont pas
              respectés, vous pouvez également adresser une réclamation auprès de la{" "}
              <a
                href="https://www.cnil.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline hover:text-zinc-300"
              >
                CNIL (cnil.fr)
              </a>
              .
            </p>
          </div>
        </section>
      )}

      {/* ONGLET 3 : CONDITIONS GÉNÉRALES D'UTILISATION (CGU) */}
      {activeTab === "cgu" && (
        <section className="space-y-8 text-sm leading-relaxed">
          <div>
            <h2 className="text-lg font-semibold text-white mb-2">1. Objet et acceptation</h2>
            <p>
              Les présentes Conditions Générales d&apos;Utilisation (CGU) ont pour objet de définir les modalités
              d&apos;accès et d&apos;utilisation de la plateforme <strong className="text-zinc-200">Rawdio</strong>{" "}
              (<span className="text-zinc-200">rawdio.fr</span>), qui permet aux artistes, beatmakers, ingénieurs du son
              et équipes musicales d&apos;héberger des fichiers audio, de collaborer autour de leurs morceaux et de
              créer des pages de promotion (Fan Links).
            </p>
            <p className="mt-2">
              La création d&apos;un compte ou l&apos;utilisation du service implique l&apos;acceptation pleine et
              entière des présentes CGU.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">2. Accès au service et compte utilisateur</h2>
            <p>
              Rawdio est actuellement proposé gratuitement en version bêta. L&apos;accès aux fonctionnalités de
              stockage, de collaboration et de Fan Link nécessite la création d&apos;un compte via email/mot de passe ou
              Google.
            </p>
            <p className="mt-2">
              L&apos;utilisateur s&apos;engage à fournir des informations exactes, à maintenir la confidentialité de ses
              identifiants de connexion et à être âgé d&apos;au moins 15 ans (ou de disposer de l&apos;autorisation de
              son représentant légal). L&apos;utilisateur est seul responsable de toute activité réalisée depuis son
              compte.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">
              3. Propriété intellectuelle sur vos contenus (musique &amp; visuels)
            </h2>
            <p>
              <strong className="text-zinc-200">
                Vous restez 100 % propriétaire de vos créations.
              </strong>{" "}
              Rawdio ne revendique aucun droit de propriété sur les fichiers audio, bounces, maquettes, pochettes,
              textes ou métadonnées que vous déposez sur la plateforme.
            </p>
            <p className="mt-2">
              Pour permettre le fonctionnement technique du service, vous accordez uniquement à Rawdio une licence
              technique non exclusive, mondiale et gratuite, strictement limitée à la durée pendant laquelle vos
              contenus restent hébergés sur la plateforme, aux seules fins de les stocker, les traiter techniquement
              (analyse de tempo/forme d&apos;onde, lecture audio), les diffuser en streaming et les afficher aux
              personnes que vous autorisez (collaborateurs invités, liens de partage privés ou publics, pages Fan Link).
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">
              4. Engagements et responsabilité de l&apos;utilisateur
            </h2>
            <p className="mb-2">En utilisant Rawdio, vous vous engagez à :</p>
            <ul className="space-y-2 list-disc pl-5">
              <li>
                Détenir l&apos;ensemble des droits et autorisations nécessaires (droits d&apos;auteur, droits voisins,
                droits à l&apos;image) sur les fichiers audio, pochettes et contenus que vous mettez en ligne ou
                partagez.
              </li>
              <li>
                Ne pas héberger ni partager de contenus illicites, contrefaisants, diffamatoires, haineux, violents ou
                portant atteinte aux droits de tiers.
              </li>
              <li>
                Ne pas perturber le fonctionnement du service, ne pas tenter de contourner les quotas de stockage ou les
                mesures de sécurité, et ne pas utiliser Rawdio à des fins de spam ou d&apos;hébergement abusif.
              </li>
              <li>
                Assumer l&apos;entière responsabilité des liens de partage publics et des pages Fan Link que vous créez,
                ainsi que des liens externes vers des plateformes tierces (Spotify, Apple Music, Deezer, etc.) que vous
                y référencez.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">5. Modération et retrait de contenu</h2>
            <p>
              En sa qualité d&apos;hébergeur technique, Rawdio n&apos;est pas soumis à une obligation générale de
              surveillance des contenus déposés. Toutefois, Rawdio se réserve le droit de retirer sans préavis tout
              contenu manifestement illicite, signalé comme portant atteinte à des droits de propriété intellectuelle ou
              contraire aux présentes CGU.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">
              6. Disponibilité, version bêta et sauvegardes
            </h2>
            <p>
              Rawdio est actuellement fourni « en l&apos;état » dans le cadre d&apos;une version bêta. L&apos;éditeur
              s&apos;efforce d&apos;assurer la meilleure disponibilité et sécurité possibles, mais ne peut garantir un
              fonctionnement ininterrompu ni exempt d&apos;anomalies techniques.
            </p>
            <p className="mt-2">
              <strong className="text-zinc-200">Sauvegardes :</strong> Rawdio est un espace de travail et de partage et
              ne constitue pas un service d&apos;archivage garanti. L&apos;utilisateur est tenu de conserver ses propres
              copies de sauvegarde originales de l&apos;ensemble de ses fichiers audio et visuels. La responsabilité de
              l&apos;éditeur ne saurait être engagée en cas de perte de fichiers ou d&apos;indisponibilité temporaire du
              service.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">7. Suppression de compte et résiliation</h2>
            <p>
              Vous pouvez demander la suppression définitive de votre compte et de vos données à tout moment en écrivant
              à{" "}
              <a href="mailto:botellajvnis@gmail.com" className="text-white underline hover:text-zinc-300">
                botellajvnis@gmail.com
              </a>
              . En cas de manquement grave ou répété aux présentes CGU, Rawdio se réserve le droit de suspendre ou
              supprimer l&apos;accès au compte concerné.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-2">8. Évolution des CGU et droit applicable</h2>
            <p>
              Les présentes CGU peuvent être modifiées à tout moment afin de refléter les évolutions du service
              (notamment lors de l&apos;introduction future d&apos;offres payantes) ou de la réglementation. La date de
              dernière mise à jour figure en haut de cette page. Les présentes CGU sont soumises au droit français.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}

export default function LegalContent() {
  return (
    <Suspense fallback={<div className="max-w-5xl mx-auto py-16 text-center text-zinc-500">Chargement...</div>}>
      <LegalContentInner />
    </Suspense>
  );
}
