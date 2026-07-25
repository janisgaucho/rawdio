import { NextResponse } from 'next/server';
import ogs from 'open-graph-scraper';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get('url');

  if (!targetUrl) {
    return NextResponse.json({ error: 'URL manquante' }, { status: 400 });
  }

  try {
    // --- 1. LE CAS "APPLE MUSIC" (L'astuce de l'API iTunes) ---
    if (targetUrl.includes('music.apple.com') || targetUrl.includes('apple.co')) {
      // On extrait la suite de chiffres à la fin du lien (l'ID du morceau)
      const match = targetUrl.match(/\/([0-9]+)(\?|$)/);
      
      if (match && match[1]) {
        const trackId = match[1];
        
        // On interroge l'API publique d'Apple (pas de blocage, réponse ultra rapide)
        const appleRes = await fetch(`https://itunes.apple.com/lookup?id=${trackId}&country=fr`);
        const appleData = await appleRes.json();

        if (appleData.results && appleData.results.length > 0) {
          const track = appleData.results[0];
          return NextResponse.json({
            // CORRECTION : On ne garde que trackName pour exclure l'artiste du titre
            title: track.trackName || 'Titre inconnu',
            // L'API renvoie une petite image 100x100, on remplace par 600x600 pour la HD
            image: track.artworkUrl100.replace('100x100bb', '600x600bb'),
            description: track.collectionName || '',
          });
        }
      }
    }

    // --- 2. LE CAS GÉNÉRAL (Spotify, Deezer, etc.) ---
    const options = {
      url: targetUrl,
      fetchOptions: {
        headers: {
          // On se fait passer pour le robot de Google, souvent ignoré par les pare-feux
          'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
          'Accept-Language': 'fr-FR,fr;q=0.9',
        },
      },
    };

    const { result } = await ogs(options);

    let imageUrl = '';
    if (Array.isArray(result.ogImage) && result.ogImage.length > 0) {
      imageUrl = result.ogImage[0].url;
    } else if (result.ogImage && typeof result.ogImage === 'object' && 'url' in result.ogImage) {
      imageUrl = (result.ogImage as any).url;
    } else if (typeof result.ogImage === 'string') {
      imageUrl = result.ogImage;
    }

    return NextResponse.json({
      title: result.ogTitle || 'Titre inconnu',
      image: imageUrl,
      description: result.ogDescription || '',
    });
    
  } catch (error) {
    console.error('Erreur scraping:', error);
    return NextResponse.json({ error: 'Impossible de lire ce lien' }, { status: 500 });
  }
}