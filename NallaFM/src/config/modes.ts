/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// =====================================================
// DEVELOPER: CONFIGURE THE FIXED YOUTUBE PLAYLIST IDS HERE
// =====================================================

export type ModeId = 'genzSookun' | 'bihari' | 'nostalgia90s' | 'nostalgia0610' | 'chatpateGaane';

export const DEFAULT_MODE: ModeId = 'nostalgia90s';

export interface VisualSticker {
  text: string;
  top: string;
  left?: string;
  right?: string;
  rotate: string;
  style?: string;
}

export interface VisualAtmosphere {
  themeStyle: 'late-night' | 'bihari' | 'nostalgia90s' | 'nostalgia0610' | 'chatpate';
  accentColor: string;
  accentGlow: string;
  watermark: string;
  stickers: VisualSticker[];
  memoNumber: string;
  ambientNote: string;
  ambientDetailTitle: string;
  ambientDetailSubtitle: string;
  archiveLabel: string;
}

export interface ModeConfig {
  id: ModeId;
  title: string;
  titleDevanagari?: string;
  titleLatin: string;
  subtitle: string;
  vibe: string;
  iconSymbol: string;
  /**
   * Fixed YouTube Playlist ID or Full Playlist URL.
   * Developer can replace these with any public/unlisted YouTube playlist.
   */
  playlistId: string;
  bgImage: string;
  onlineCount: number;
  quotes: string[];
  atmosphere: VisualAtmosphere;
}

/**
 * Helper to safely extract YouTube Playlist ID from a URL or raw ID string.
 */
export function extractPlaylistId(urlOrId: string): string {
  if (!urlOrId || typeof urlOrId !== 'string') return '';
  const trimmed = urlOrId.trim();
  if (!trimmed) return '';

  if (trimmed.includes('list=')) {
    const match = trimmed.match(/[?&]list=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return match[1];
    }
  }

  return trimmed;
}

/**
 * PERMANENT FIXED MUSIC MODES
 */
export const MODES: Record<ModeId, ModeConfig> = {
  genzSookun: {
    id: 'genzSookun',
    title: 'GenZ Sookun',
    titleDevanagari: '',
    titleLatin: 'GenZ Sookun',
    subtitle: '2 AM • world off • headphones on',
    vibe: 'Late Night',
    iconSymbol: '🌙',
    // 1. GENZ SOOKUN FIXED PLAYLIST
    playlistId: 'PLCu-yCotR3lM',
    bgImage: '/src/assets/images/genz_late_night_1786725702186.jpg',
    onlineCount: 812,
    quotes: [
      "Some songs don't play. They take you back.",
      "2 AM. Headphones on. World off.",
      "Bas ek gaana aur...",
      "This song was a whole era.",
      "Volume full. Feelings louder.",
      "POV: you're back in your main character era.",
      "Those nights had better songs.",
      "Maybe we don't miss the time. We miss who we were.",
      "Those days had bad cameras but better memories.",
      "Dil se nikli aawaz, raat ke 2 baje.",
    ],
    atmosphere: {
      themeStyle: 'late-night',
      accentColor: '#818cf8',
      accentGlow: 'rgba(129, 140, 248, 0.35)',
      watermark: 'सुकून 2 AM',
      memoNumber: 'MEMO #0214',
      ambientNote: "it's 2 am and the playlist is carrying me.",
      ambientDetailTitle: 'Adrak Chai',
      ambientDetailSubtitle: 'Steaming mug • diary open',
      archiveLabel: '2 AM SOOKUN • VOL 01',
      stickers: [
        {
          text: 'in my own era 🌸',
          top: '28%',
          left: '7%',
          rotate: '-3deg',
          style: 'bg-indigo-950/60 text-indigo-200 border-indigo-500/30',
        },
        {
          text: "it's 2 am and the playlist is carrying me.",
          top: '32%',
          right: '8%',
          rotate: '2deg',
          style: 'bg-purple-950/60 text-purple-200 border-purple-500/30',
        },
      ],
    },
  },

  bihari: {
    id: 'bihari',
    title: 'बिहारी Bangers',
    titleDevanagari: 'बिहारी',
    titleLatin: 'Bangers',
    subtitle: 'Desi Folk • Bhojpuri Hits • Village Energy',
    vibe: 'Desi Energy',
    iconSymbol: '🟠',
    // 2. BIHARI BANGERS FIXED PLAYLIST
    playlistId: 'PLGVubu3b68tc',
    bgImage: '/src/assets/images/bihari_dj_bangers_1786725715824.jpg',
    onlineCount: 894,
    quotes: [
      'जब बजेगा डीजे, तब थिरकेगा पूरा यूपी-बिहार!',
      'बेस इतना तेज़ कि कलेजा हिल जाए!',
      'गाँव की शाम और देसी बीट्स का तगड़ा वाइब.',
      'नाचो ऐसे कि दुनिया देखती रह जाए!',
      'देसी बीट्स + मॉडर्न स्वैग = बिहारी बैंगर्स!',
      'धूल उड़ेगी जब स्पीकर फटेगा!',
      'Speaker fat jaye par gaana na ruke!',
    ],
    atmosphere: {
      themeStyle: 'bihari',
      accentColor: '#f59e0b',
      accentGlow: 'rgba(245, 158, 11, 0.4)',
      watermark: 'बिहारी बैंगर्स',
      memoNumber: 'DESI #999',
      ambientNote: 'गाँव का माहौल • देसी बीट्स फुल वॉल्यूम 🔊',
      ambientDetailTitle: 'देसी चाय & समोसा',
      ambientDetailSubtitle: 'चौपाल पर जमावड़ा • धुआंधार बीट्स',
      archiveLabel: 'DESI BANGERS • 2026',
      stickers: [
        {
          text: 'देसी DJ साउंड 🔊',
          top: '24%',
          left: '8%',
          rotate: '-4deg',
          style: 'bg-amber-950/70 text-amber-300 border-amber-500/40',
        },
        {
          text: 'नाच देखि के दुनिया दीवानी 🔥',
          top: '30%',
          right: '7%',
          rotate: '3deg',
          style: 'bg-orange-950/70 text-orange-300 border-orange-500/40',
        },
      ],
    },
  },

  nostalgia90s: {
    id: 'nostalgia90s',
    title: '90s Ki Yaadein',
    titleDevanagari: '90s',
    titleLatin: 'Ki Yaadein',
    subtitle: 'Cassettes • Doordarshan • Tungsten Warmth',
    vibe: '90s Nostalgia',
    iconSymbol: '📻',
    // 3. 90s KI YAADEIN FIXED PLAYLIST
    playlistId: 'PLFEX13JPUNok',
    bgImage: '/src/assets/images/nostalgia_90s_india_1786730734834.jpg',
    onlineCount: 928,
    quotes: [
      'Doordarshan par Chitrahaar aur Rangoli ka intezaar.',
      'Cassette ko pencil se rewind karne wala sukoon.',
      'T-Series ki audio cassette aur Philips ka tape deck.',
      'Rotary landline par ghanton lambi baatein.',
      'Inland letters, postcard, aur purane zamaane ke geet.',
      'Kumar Sanu, Alka Yagnik, Udit Narayan ki madhur aawaz.',
      'Sunday subah Jungle Book aur shaam ko Bollywood cinema.',
      'Tungsten bulb ki peeli roshni aur radio par Hawa Mahal.',
    ],
    atmosphere: {
      themeStyle: 'nostalgia90s',
      accentColor: '#eab308',
      accentGlow: 'rgba(234, 179, 8, 0.38)',
      watermark: '90s का जमाना',
      memoNumber: 'AIR #1994',
      ambientNote: 'T-Series Cassette • Philips Tape Deck 📼',
      ambientDetailTitle: 'Chitrahaar & Radio',
      ambientDetailSubtitle: 'Doordarshan • Rotary Landline',
      archiveLabel: '90s NOSTALGIA • VOL 01',
      stickers: [
        {
          text: 'Cassette Side A / Side B 📼',
          top: '25%',
          left: '6%',
          rotate: '-2.5deg',
          style: 'bg-amber-950/80 text-amber-200 border-amber-500/40',
        },
        {
          text: 'Doordarshan Chitrahaar 📺',
          top: '33%',
          right: '6%',
          rotate: '3.5deg',
          style: 'bg-yellow-950/80 text-yellow-200 border-yellow-500/40',
        },
      ],
    },
  },

  nostalgia0610: {
    id: 'nostalgia0610',
    title: '2006s-10',
    titleDevanagari: '2006s',
    titleLatin: '-10',
    subtitle: 'Nokia • MP3s • Orkut Era',
    vibe: '2006–2010 Nostalgia',
    iconSymbol: '🕰️',
    // 4. 2006s-10 FIXED PLAYLIST
    playlistId: 'PLBvmFNZ4B2Yw',
    bgImage: '/src/assets/images/nostalgia_2006_2010_1786730104847.jpg',
    onlineCount: 718,
    quotes: [
      'Bluetooth se 2.4MB ka gana transfer karne ka sukoon.',
      'Sony Ericsson walkman earphones and 128kbps magic.',
      'Orkut testimonials and late-night SMS packs.',
      'Downloading MP3s on cyber cafe desktop with IDM.',
      'Nokia 5310 XpressMusic playing Bollywood chartbusters.',
      'Remember setting your favorite song as caller tune?',
      'Those school diary song lyrics and Nokia snake game.',
      'Early YouTube 240p videos buffering on dial-up internet.',
    ],
    atmosphere: {
      themeStyle: 'nostalgia0610',
      accentColor: '#f97316',
      accentGlow: 'rgba(249, 115, 22, 0.38)',
      watermark: '2006-2010',
      memoNumber: 'NOKIA #5310',
      ambientNote: 'Sony Ericsson Walkman • Bluetooth 2.0 🎵',
      ambientDetailTitle: 'Cyber Cafe & MP3',
      ambientDetailSubtitle: 'Orkut Scrapbook • CRT Monitor',
      archiveLabel: '2006–10 ARCHIVE • VOL 04',
      stickers: [
        {
          text: 'Nokia 5310 XpressMusic 🎶',
          top: '25%',
          left: '7%',
          rotate: '-3deg',
          style: 'bg-amber-950/70 text-amber-200 border-amber-500/30',
        },
        {
          text: 'Bluetooth Sending... 📲',
          top: '32%',
          right: '8%',
          rotate: '2.5deg',
          style: 'bg-orange-950/70 text-orange-200 border-orange-500/30',
        },
      ],
    },
  },

  chatpateGaane: {
    id: 'chatpateGaane',
    title: 'Chatpate Gaane',
    titleDevanagari: 'चटपटे',
    titleLatin: 'Gaane',
    subtitle: 'Spicy Masala • Bollywood Tadka • High Energy Hits',
    vibe: 'Spicy Masala',
    iconSymbol: '🌶️',
    // =========================================================================================
    // 5. CHATPATE GAANE PLAYLIST ID (PASTE YOUR YOUTUBE PLAYLIST ID OR URL HERE)
    // Example format: 'PLCu-yCotR3lM...' or 'https://www.youtube.com/playlist?list=PL...'
    // =========================================================================================
    playlistId: 'PLcvxWq5FGSG8',
    bgImage: '/src/assets/images/chatpate_party_bg_1787081438677.jpg',
    onlineCount: 864,
    quotes: [
      'चटपटा बॉलीवुड तड़का और मसालेदार बीट्स!',
      'मसालेदार गाने, चाय और तीखी मिर्ची वाली वाइब!',
      'Life thodi spicy honi chahiye, aur gaane bilkul chatpate!',
      'Ekdum kadak masala beats on full volume!',
      'Bollywood chartbusters with extra tadka!',
      'Jab dil maange thoda spicy, suno Chatpate Gaane!',
      'High energy, spicy tunes, non-stop entertainment!',
      'Mirchi lagne do, bass badhne do!',
    ],
    atmosphere: {
      themeStyle: 'chatpate',
      accentColor: '#f43f5e',
      accentGlow: 'rgba(244, 63, 94, 0.42)',
      watermark: 'चटपटे गाने 🌶️',
      memoNumber: 'MASALA #108',
      ambientNote: 'Spicy Bollywood Masala • Street Beats 🌶️',
      ambientDetailTitle: 'तीखी चाट & मसाला चाय',
      ambientDetailSubtitle: 'Bollywood Tadka • High Voltage Beats',
      archiveLabel: 'CHATPATE MASALA • 2026',
      stickers: [
        {
          text: 'चटपटा मसाला तड़का 🌶️',
          top: '24%',
          left: '7%',
          rotate: '-3.5deg',
          style: 'bg-rose-950/80 text-rose-200 border-rose-500/40',
        },
        {
          text: 'Spicy Beats ON 🔥',
          top: '32%',
          right: '7%',
          rotate: '3deg',
          style: 'bg-red-950/80 text-amber-200 border-red-500/40',
        },
      ],
    },
  },
};
