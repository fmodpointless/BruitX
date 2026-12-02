/**
 * ============================================================================
 *  BruitX // guns.lol themed bio-link configuration
 * ============================================================================
 */
window.PROFILE_CONFIG = {
  // Discord User ID, von der Name, Avatar, Banner, Badges & Status geladen werden
  discordUserId: "1043565813577293965",

  // Fallback-Werte (werden sofort angezeigt, bis die Live-API antwortet)
  fallbackProfile: {
    displayName: "BruitX",
    username: "bruiiiit",
    avatarUrl:
      "https://cdn.discordapp.com/avatars/1043565813577293965/93bbc753cd25feb049d8a0114f7996df.png?size=512",
    bannerUrl: null,
    createdAt: "2022-11-19T16:37:58.472Z",
  },

  // Splash-Overlay vor dem Betreten der Seite
  splash: {
    enabled: true,
    text: "click to enter...",
  },

  // Browser-Tab-Titel Animation
  animatedTitle: {
    enabled: true,
    prefix: "@",
    baseTitle: "BruitX",
    speedMs: 260,
  },

  // Visuelles Theme & Effekte
  theme: {
    accentColor: "#38e8d6",
    secondaryColor: "#7c5cff",
    // Partikel-Hintergrund: "stars" | "snow" | "none"
    particleMode: "stars",
    cursorTrail: true,
    tilt3D: true,
    scanlines: false,
    usernameSparkles: true,
  },

  // Typewriter Bio-Zeilen
  bios: [
    "this is ai slopped",
    "bruitx",
    "@bruiiiit",
  ],

  // Standort-Tags (optional auf null setzen zum Ausblenden)
  location: "Germany",
  city: "Berlin",

  // Zusätzliche Badges neben deinen echten Discord-Badges
  customBadges: [
    { icon: "crown", label: "Owner" },
    { icon: "dev", label: "Developer" },
    { icon: "verified", label: "Verified" },
  ],

  // Links (TikTok & Spotify)
  socials: [
    {
      name: "TikTok",
      icon: "tiktok",
      url: "https://www.tiktok.com/@b.r.u.i.t",
    },
    {
      name: "Spotify",
      icon: "spotify",
      url: "https://open.spotify.com/user/31bkt7ftq6wocmbgpmcrkm4za5mq?si=925301add8994311",
    },
  ],

  // Optionale Featured Link-Karten (leer lassen)
  featuredLinks: [],

  // Musik-Player: spielt automatisch jede .mp3/.wav/.ogg/.m4a aus assets/musik/ ab
  music: {
    enabled: true,
    autoplayOnEnter: true,
    defaultVolume: 0.45,
    musicDirectories: ["./assets/musik/", "./assets/music/"],
    tracks: [
      {
        title: "Jezioro szczęścia",
        artist: "Bajm",
        audioUrl: "./assets/musik/Jezioro szczęścia.mp3",
      },
    ],
  },
};
