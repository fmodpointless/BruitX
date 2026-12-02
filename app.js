(() => {
  const cfg = window.PROFILE_CONFIG || {};
  const userId = cfg.discordUserId || "1043565813577293965";

  const state = {
    displayName: cfg.fallbackProfile?.displayName || "BruitX",
    username: cfg.fallbackProfile?.username || "bruiiiit",
    avatarUrl: cfg.fallbackProfile?.avatarUrl || "",
    bannerUrl: cfg.fallbackProfile?.bannerUrl || null,
    createdAt: cfg.fallbackProfile?.createdAt || null,
    status: "online",
    lanyardActive: false,
    discordFlags: [],
    entered: !cfg.splash?.enabled,
    toastTimer: null,
  };

  // =========================================================================
  // Helpers
  // =========================================================================
  const $ = (id) => document.getElementById(id);

  function hexToRgbTuple(hex) {
    if (!hex || typeof hex !== "string") return null;
    const clean = hex.replace("#", "").trim();
    const full =
      clean.length === 3
        ? clean
            .split("")
            .map((c) => c + c)
            .join("")
        : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
    const num = parseInt(full, 16);
    return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r.toString().padStart(2, "0")}`;
  }

  function showToast(message) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied ${label || text}`);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(`Copied ${label || text}`);
    }
  }

  function withSize(url, size = 512) {
    if (!url) return "";
    return url.includes("?") ? url : `${url}?size=${size}`;
  }

  // =========================================================================
  // Theme Initialization
  // =========================================================================
  function applyTheme() {
    const root = document.documentElement;
    const accent = cfg.theme?.accentColor || "#38e8d6";
    const secondary = cfg.theme?.secondaryColor || "#7c5cff";
    root.style.setProperty("--accent", accent);
    root.style.setProperty("--accent-2", secondary);

    const rgb1 = hexToRgbTuple(accent);
    const rgb2 = hexToRgbTuple(secondary);
    if (rgb1) root.style.setProperty("--accent-rgb", rgb1);
    if (rgb2) root.style.setProperty("--accent-2-rgb", rgb2);

    const scanlines = $("scanlines");
    if (scanlines && cfg.theme?.scanlines === false) {
      scanlines.classList.add("hidden");
    }

    if (cfg.theme?.usernameSparkles !== false) {
      initUsernameSparkles();
    }
  }

  function initUsernameSparkles() {
    const layer = $("sparkles-layer");
    if (!layer) return;
    const positions = [
      { top: "-4px", left: "-6px", delay: "0s" },
      { top: "18%", right: "-10px", delay: "0.7s" },
      { bottom: "-2px", left: "32%", delay: "1.3s" },
      { top: "-6px", right: "22%", delay: "1.9s" },
    ];
    positions.forEach((p) => {
      const star = document.createElement("span");
      star.className = "sparkle-star";
      if (p.top) star.style.top = p.top;
      if (p.bottom) star.style.bottom = p.bottom;
      if (p.left) star.style.left = p.left;
      if (p.right) star.style.right = p.right;
      star.style.animationDelay = p.delay;
      layer.appendChild(star);
    });
  }

  // =========================================================================
  // SVG Icons Library (Badges & Socials)
  // =========================================================================
  const BADGE_SVGS = {
    crown: {
      label: "Owner",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/></svg>`,
    },
    dev: {
      label: "Developer",
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    },
    verified: {
      label: "Verified",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 2.1 3.2-.3.7 3.1 2.7 1.7-1.2 3 1.2 3-2.7 1.7-.7 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.7-3.1-2.7-1.7 1.2-3-1.2-3 2.7-1.7.7-3.1 3.2.3L12 2zm-1.1 13.6l5.3-5.3-1.4-1.4-3.9 3.9-1.9-1.9-1.4 1.4 3.3 3.3z"/></svg>`,
    },
    bolt: {
      label: "Booster",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    },
    star: {
      label: "OG",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
    },
    music: {
      label: "Audio",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg>`,
    },
    skull: {
      label: "Vamp",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C7 2 3 5.8 3 10.5c0 2.9 1.5 5.4 3.8 6.9V20a1 1 0 0 0 1 1h1.5v-2h1.5v2h2.4v-2h1.5v2H16a1 1 0 0 0 1-1v-2.6c2.3-1.5 3.8-4 3.8-6.9C21 5.8 17 2 12 2zm-3 10.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>`,
    },
    discord_hypesquad: {
      label: "HypeSquad",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 6v6c0 5.5 3.4 10.7 8 12 4.6-1.3 8-6.5 8-12V6l-8-4zm0 4.2l4 2v3.6c0 3.5-1.7 6.8-4 8-2.3-1.2-4-4.5-4-8V8.2l4-2z"/></svg>`,
    },
    discord_dev: {
      label: "Active Developer",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l8 4.5v11L12 22l-8-4.5v-11L12 2zm-1.5 7L7 12l3.5 3 1.2-1.3L9.6 12l2.1-1.7L10.5 9zm3 0l-1.2 1.3L14.4 12l-2.1 1.7 1.2 1.3L17 12l-3.5-3z"/></svg>`,
    },
    discord_early: {
      label: "Early Supporter",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9zm1 13h-2v-2h2v2zm0-4h-2V7h2v5z"/></svg>`,
    },
  };

  const DISCORD_FLAG_MAP = {
    HOUSE_BRAVERY: { badge: "discord_hypesquad", label: "HypeSquad Bravery" },
    HOUSE_BRILLIANCE: { badge: "discord_hypesquad", label: "HypeSquad Brilliance" },
    HOUSE_BALANCE: { badge: "discord_hypesquad", label: "HypeSquad Balance" },
    ACTIVE_DEVELOPER: { badge: "discord_dev", label: "Active Developer" },
    VERIFIED_DEVELOPER: { badge: "discord_dev", label: "Verified Bot Developer" },
    EARLY_SUPPORTER: { badge: "discord_early", label: "Early Supporter" },
    HYPESQUAD_EVENTS: { badge: "discord_hypesquad", label: "HypeSquad Events" },
    STAFF: { badge: "crown", label: "Discord Staff" },
    PARTNER: { badge: "star", label: "Discord Partner" },
  };

  const SOCIAL_SVGS = {
    discord: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>`,
    "discord-link": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>`,
    github: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55v-1.94c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.27-1.68-1.27-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.75 2.68 1.24 3.33.95.1-.74.4-1.24.72-1.53-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.16 1.18a10.97 10.97 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13v3.16c0 .31.21.67.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>`,
    youtube: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.56 12 3.56 12 3.56s-7.5 0-9.38.51A3.01 3.01 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3.01 3.01 0 0 0 2.12 2.13c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.01 3.01 0 0 0 2.12-2.13A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8zM9.6 15.6V8.4l6.25 3.6-6.25 3.6z"/></svg>`,
    spotify: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.52 17.34c-.22.36-.69.47-1.05.25-2.88-1.76-6.51-2.16-10.78-1.18-.41.09-.82-.16-.91-.57-.1-.41.16-.82.57-.91 4.68-1.07 8.69-.61 11.92 1.36.36.22.47.69.25 1.05zm1.47-3.27c-.28.45-.87.59-1.32.31-3.3-2.03-8.33-2.61-12.23-1.43-.5.15-1.03-.13-1.19-.64-.15-.5.13-1.03.64-1.19 4.46-1.35 10-.7 13.79 1.63.45.28.59.87.31 1.32zm.13-3.41C15.16 8.31 8.61 8.1 4.83 9.25c-.61.18-1.25-.16-1.43-.77-.18-.61.16-1.25.77-1.43 4.35-1.32 11.58-1.07 16.14 1.64.55.33.73 1.04.4 1.59-.33.55-1.04.73-1.59.38z"/></svg>`,
    x: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
    instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`,
    tiktok: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.3 6.3 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z"/></svg>`,
    steam: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.98 0C5.67 0 .51 4.86.04 11.05l6.43 2.66a3.38 3.38 0 0 1 1.91-.59l2.86-4.15v-.06a4.5 4.5 0 1 1 4.5 4.5h-.1l-4.08 2.91a3.39 3.39 0 0 1-6.75.4L.2 14.81C1.46 20.07 6.26 24 11.98 24 18.61 24 24 18.61 24 11.98 24 5.37 18.61 0 11.98 0z"/></svg>`,
    link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  };

  // =========================================================================
  // Profile Rendering
  // =========================================================================
  function renderProfileUI() {
    const nameEl = $("profile-name-text");
    const handleEl = $("profile-handle");
    const avatarEl = $("profile-avatar");
    const miniAvatarEl = $("discord-mini-avatar");
    const discordNameEl = $("discord-card-name");
    const faviconEl = $("dynamic-favicon");
    const bannerEl = $("card-banner");
    const idTextEl = $("discord-id-text");
    const openLinkEl = $("discord-open-link");

    if (nameEl) nameEl.textContent = state.displayName;
    if (handleEl) handleEl.textContent = `@${state.username}`;
    if (discordNameEl) discordNameEl.textContent = state.displayName;
    if (idTextEl) idTextEl.textContent = userId;
    if (openLinkEl) {
      openLinkEl.href = `https://discord.com/users/${userId}`;
    }

    if (state.avatarUrl) {
      const hiRes = withSize(state.avatarUrl, 512);
      const loRes = withSize(state.avatarUrl, 128);
      if (avatarEl) avatarEl.src = hiRes;
      if (miniAvatarEl) miniAvatarEl.src = loRes;
      if (faviconEl) faviconEl.href = loRes;
    }

    const profileCardEl = $("profile-card");
    if (bannerEl) {
      if (state.bannerUrl) {
        bannerEl.style.backgroundImage = `url("${withSize(state.bannerUrl, 1024)}")`;
        bannerEl.classList.add("has-image");
        profileCardEl?.classList.add("has-banner");
      } else {
        bannerEl.style.backgroundImage = "";
        bannerEl.classList.remove("has-image");
        profileCardEl?.classList.remove("has-banner");
      }
    }

    if (state.createdAt) {
      const date = new Date(state.createdAt);
      if (!Number.isNaN(date.getTime())) {
        const formatted = date.toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        });
        const joinedEl = $("joined-text");
        if (joinedEl) joinedEl.textContent = formatted;
      }
    }

    renderBadges();
    updateStatusDots(state.status);
  }

  function renderBadges() {
    const row = $("badges-row");
    if (!row) return;
    row.innerHTML = "";

    const items = [];
    // Real Discord flags first
    state.discordFlags.forEach((flag) => {
      const mapped = DISCORD_FLAG_MAP[flag];
      if (mapped && BADGE_SVGS[mapped.badge]) {
        items.push({
          svg: BADGE_SVGS[mapped.badge].svg,
          label: mapped.label,
        });
      }
    });

    // Custom configured badges
    (cfg.customBadges || []).forEach((b) => {
      const def = BADGE_SVGS[b.icon];
      if (def) {
        items.push({
          svg: def.svg,
          label: b.label || def.label,
        });
      }
    });

    items.forEach((item) => {
      const span = document.createElement("span");
      span.className = "badge-item";
      span.setAttribute("data-tooltip", item.label);
      span.innerHTML = item.svg;
      row.appendChild(span);
    });
  }

  function updateStatusDots(status) {
    const cls = `status-${status || "online"}`;
    const dot1 = $("avatar-status-dot");
    const dot2 = $("discord-mini-status");
    [dot1, dot2].forEach((dot) => {
      if (!dot) return;
      dot.classList.remove(
        "status-online",
        "status-idle",
        "status-dnd",
        "status-offline"
      );
      dot.classList.add(cls);
      dot.title = `Discord Status: ${status}`;
    });
  }

  // =========================================================================
  // Live Discord Sync (japi.rest + Lanyard)
  // =========================================================================
  async function fetchDiscordProfile() {
    const statusBadge = $("discord-status-badge");
    const activityText = $("discord-activity-text");

    const japiPromise = fetch(
      `https://japi.rest/discord/v1/user/${encodeURIComponent(userId)}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

    const lanyardPromise = fetch(
      `https://api.lanyard.rest/v1/users/${encodeURIComponent(userId)}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

    const [japiRes, lanyardRes] = await Promise.all([
      japiPromise,
      lanyardPromise,
    ]);

    let nameplateLabel = null;

    if (japiRes && japiRes.data) {
      const d = japiRes.data;
      state.displayName = d.global_name || d.username || state.displayName;
      state.username = d.username || state.username;
      if (d.avatarURL) state.avatarUrl = d.avatarURL;
      if (d.bannerURL) state.bannerUrl = d.bannerURL;
      if (d.createdAt) state.createdAt = d.createdAt;
      if (Array.isArray(d.public_flags_array)) {
        state.discordFlags = d.public_flags_array;
      }

      const decoEl = $("avatar-decoration");
      if (decoEl && d.avatar_decoration_data?.asset) {
        decoEl.src = `https://cdn.discordapp.com/avatar-decoration-presets/${d.avatar_decoration_data.asset}.png?size=240`;
        decoEl.classList.remove("hidden");
      }

      if (d.collectibles?.nameplate?.palette) {
        nameplateLabel = d.collectibles.nameplate.palette;
      }
    }

    if (lanyardRes && lanyardRes.success && lanyardRes.data) {
      applyLanyardData(lanyardRes.data);
    } else {
      // Clean fallback when user isn't monitored by Lanyard yet
      state.status = "online";
      if (statusBadge) statusBadge.textContent = `@${state.username}`;
      if (activityText) {
        const joinedYear = state.createdAt
          ? new Date(state.createdAt).getFullYear()
          : "2022";
        activityText.textContent = nameplateLabel
          ? `Discord profile synced · since ${joinedYear} · ${nameplateLabel} palette`
          : `Discord profile synced · since ${joinedYear}`;
      }
    }

    renderProfileUI();
  }

  function applyLanyardData(data) {
    state.lanyardActive = true;
    const u = data.discord_user;
    if (u) {
      state.displayName = u.global_name || u.username || state.displayName;
      state.username = u.username || state.username;
      if (u.avatar) {
        const ext = u.avatar.startsWith("a_") ? "gif" : "png";
        state.avatarUrl = `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${ext}`;
      }
    }

    state.status = data.discord_status || "offline";
    updateStatusDots(state.status);

    const statusBadge = $("discord-status-badge");
    const activityText = $("discord-activity-text");

    const statusLabels = {
      online: "Online",
      idle: "Idle",
      dnd: "DND",
      offline: "Offline",
    };
    if (statusBadge) {
      statusBadge.textContent = statusLabels[state.status] || "Discord";
    }

    if (activityText) {
      if (data.listening_to_spotify && data.spotify) {
        activityText.textContent = `Listening to ${data.spotify.song} — ${data.spotify.artist}`;
      } else if (Array.isArray(data.activities) && data.activities.length > 0) {
        const custom = data.activities.find((a) => a.type === 4);
        const game = data.activities.find((a) => a.type !== 4);
        if (game) {
          const detail = game.details ? ` · ${game.details}` : "";
          activityText.textContent = `${game.name}${detail}`;
        } else if (custom && custom.state) {
          activityText.textContent = custom.state;
        } else {
          activityText.textContent = `@${state.username} on Discord`;
        }
      } else {
        activityText.textContent = `@${state.username} · ${
          statusLabels[state.status] || "Discord"
        }`;
      }
    }
  }

  // =========================================================================
  // Socials, Featured Links & Metadata
  // =========================================================================
  function renderStaticSections() {
    // Location & City
    const locPill = $("meta-location");
    const locText = $("location-text");
    if (!cfg.location && locPill) {
      locPill.classList.add("hidden");
    } else if (locText && cfg.location) {
      locText.textContent = cfg.location;
    }

    const cityPill = $("meta-city");
    const cityText = $("city-text");
    if (!cfg.city && cityPill) {
      cityPill.classList.add("hidden");
    } else if (cityText && cfg.city) {
      cityText.textContent = cfg.city;
    }

    // Social Links
    const socialsRow = $("socials-row");
    if (socialsRow) {
      socialsRow.innerHTML = "";
      (cfg.socials || []).forEach((s) => {
        const iconSvg = SOCIAL_SVGS[s.icon] || SOCIAL_SVGS.link;
        if (s.action === "copy-discord") {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "social-btn";
          btn.setAttribute("aria-label", s.name || "Copy Discord");
          btn.innerHTML = `${iconSvg}<span>${s.name || "Discord"}</span>`;
          btn.addEventListener("click", () => {
            copyText(state.username, `@${state.username}`);
          });
          socialsRow.appendChild(btn);
        } else if (s.url) {
          const a = document.createElement("a");
          a.className = "social-btn";
          a.href = s.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.setAttribute("aria-label", s.name || s.icon);
          a.innerHTML = `${iconSvg}<span>${s.name || s.icon}</span>`;
          socialsRow.appendChild(a);
        }
      });
    }

    // Featured Links
    const featuredEl = $("featured-links");
    if (featuredEl) {
      featuredEl.innerHTML = "";
      (cfg.featuredLinks || []).forEach((link) => {
        if (!link.url) return;
        const a = document.createElement("a");
        a.className = "featured-link-card";
        a.href = link.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";

        const left = document.createElement("div");
        const title = document.createElement("div");
        title.className = "featured-link-title";
        title.textContent = link.title || link.url;
        left.appendChild(title);

        if (link.subtitle) {
          const sub = document.createElement("div");
          sub.className = "featured-link-sub";
          sub.textContent = link.subtitle;
          left.appendChild(sub);
        }

        a.appendChild(left);

        if (link.badge) {
          const badge = document.createElement("span");
          badge.className = "featured-link-badge";
          badge.textContent = link.badge;
          a.appendChild(badge);
        }

        featuredEl.appendChild(a);
      });
    }
  }

  // =========================================================================
  // Typewriter Bio & Animated Browser Title
  // =========================================================================
  function initBioTypewriter() {
    const el = $("bio-typewriter");
    const lines =
      Array.isArray(cfg.bios) && cfg.bios.length
        ? cfg.bios
        : ["bruitx"];
    if (!el) return;

    let lineIdx = 0;
    let charIdx = 0;
    let deleting = false;

    function tick() {
      const current = lines[lineIdx];
      if (!deleting) {
        charIdx++;
        el.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 55);
      } else {
        charIdx--;
        el.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          lineIdx = (lineIdx + 1) % lines.length;
          setTimeout(tick, 350);
          return;
        }
        setTimeout(tick, 28);
      }
    }

    tick();
  }

  function initAnimatedTitle() {
    if (!cfg.animatedTitle?.enabled) return;
    const prefix = cfg.animatedTitle.prefix ?? "@";
    const speed = cfg.animatedTitle.speedMs || 260;
    let i = 1;
    let dir = 1;

    setInterval(() => {
      const base = state.displayName || cfg.animatedTitle.baseTitle || "BruitX";
      if (i > base.length) i = base.length;
      if (i < 1) i = 1;
      document.title = `${prefix}${base.slice(0, i)}`;
      if (i === base.length) dir = -1;
      else if (i === 1) dir = 1;
      i += dir;
    }, speed);
  }

  // =========================================================================
  // Ambient Synth & Music Player
  // =========================================================================
  class MusicController {
    constructor() {
      this.tracks = cfg.music?.tracks || [];
      this.index = 0;
      this.isPlaying = false;
      this.volume = cfg.music?.defaultVolume ?? 0.35;
      this.muted = false;
      this.elapsed = 0;
      this.timer = null;
      this.audioEl = null;

      // Web Audio Synth nodes
      this.ctx = null;
      this.masterGain = null;
      this.synthInterval = null;
      this.chordStep = 0;
    }

    init() {
      const player = $("music-player");
      if (cfg.music?.enabled === false) {
        if (player) player.classList.add("hidden");
        return;
      }

      const volSlider = $("music-volume");
      if (volSlider) {
        volSlider.value = String(this.volume);
        volSlider.addEventListener("input", (e) => {
          this.setVolume(parseFloat(e.target.value));
        });
      }

      const progress = $("music-progress");
      if (progress) {
        progress.addEventListener("input", (e) => {
          const pct = parseFloat(e.target.value) / 100;
          if (this.audioEl && this.audioEl.duration) {
            this.audioEl.currentTime = pct * this.audioEl.duration;
          }
          this.updateTimeUI();
        });
      }

      $("music-play")?.addEventListener("click", () => this.togglePlay());
      $("music-prev")?.addEventListener("click", () => this.prev());
      $("music-next")?.addEventListener("click", () => this.next());
      $("volume-hud")?.addEventListener("click", () => this.toggleMute());

      this.loadTrack(0, false);
      this.updateVolumeHUD();

      // Auto-discover any audio file regardless of filename in assets/musik/ or assets/music/
      this.discovered = false;
      this.discoveryPromise = this.tryDiscoverTracks().finally(() => {
        this.discovered = true;
      });
    }

    async tryDiscoverTracks() {
      const dirs = Array.isArray(cfg.music?.musicDirectories)
        ? cfg.music.musicDirectories
        : [cfg.music?.musicDirectory || "./assets/musik/"];

      const audioRe = /\.(mp3|wav|ogg|m4a|flac)(\?.*)?$/i;

      for (const rawDir of dirs) {
        if (!rawDir) continue;
        const baseDir = rawDir.endsWith("/") ? rawDir : `${rawDir}/`;
        let foundFiles = [];

        // 1) Local/autoindex HTTP directory listing (HTML or JSON)
        try {
          const res = await fetch(baseDir, { cache: "no-store" });
          if (res.ok) {
            const ctype = res.headers.get("content-type") || "";
            const body = await res.text();
            if (ctype.includes("application/json")) {
              const json = JSON.parse(body);
              if (Array.isArray(json)) {
                foundFiles = json
                  .map((item) => (typeof item === "string" ? item : item?.name || ""))
                  .filter((name) => audioRe.test(name));
              }
            } else {
              const doc = new DOMParser().parseFromString(body, "text/html");
              foundFiles = Array.from(doc.querySelectorAll("a[href]"))
                .map((a) => a.getAttribute("href") || "")
                .filter((href) => audioRe.test(href));
            }
          }
        } catch {
          // ignore and try next strategy
        }

        // 2) GitHub Pages fallback via public GitHub Contents API
        if (foundFiles.length === 0 && /\.github\.io$/i.test(window.location.hostname)) {
          try {
            const owner = window.location.hostname.split(".")[0];
            const pathSegs = window.location.pathname.split("/").filter(Boolean);
            const repo = pathSegs[0] || `${owner}.github.io`;
            const cleanRel = baseDir.replace(/^\.\//, "").replace(/\/$/, "");
            const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${cleanRel}`;
            const ghRes = await fetch(apiUrl);
            if (ghRes.ok) {
              const items = await ghRes.json();
              if (Array.isArray(items)) {
                foundFiles = items
                  .filter((item) => item.type === "file" && audioRe.test(item.name))
                  .map((item) => item.download_url || `${baseDir}${item.name}`);
              }
            }
          } catch {
            // ignore
          }
        }

        if (foundFiles.length > 0) {
          const configured = Array.isArray(cfg.music?.tracks) ? cfg.music.tracks : [];
          const byFile = new Map();
          const byTitle = new Map();
          configured.forEach((t) => {
            if (t.title) byTitle.set(t.title.toLowerCase(), t);
            if (!t.audioUrl) return;
            const fname = decodeURIComponent(t.audioUrl.split("/").pop().split("?")[0]).toLowerCase();
            byFile.set(fname, t);
          });

          const seen = new Set();
          const discovered = [];
          for (const href of foundFiles) {
            const rawName = decodeURIComponent(href.split("/").pop().split("?")[0]);
            if (seen.has(rawName)) continue;
            seen.add(rawName);
            const cleanTitle = rawName.replace(/\.(mp3|wav|ogg|m4a|flac)$/i, "");
            const url =
              href.startsWith("http") || href.startsWith("/") || href.startsWith("./")
                ? href
                : `${baseDir}${href}`;
            const matched =
              byFile.get(rawName.toLowerCase()) ||
              byTitle.get(cleanTitle.toLowerCase());
            const id3 = matched ? null : await this.readId3Tags(url);
            discovered.push({
              title: matched?.title || id3?.title || cleanTitle,
              artist: matched?.artist || id3?.artist || "BruitX",
              audioUrl: url,
            });
          }

          if (discovered.length > 0) {
            discovered.sort((a, b) => a.title.localeCompare(b.title));
            this.tracks = discovered;
            this.loadTrack(0, this.isPlaying);
            return true;
          }
        }
      }
      return false;
    }

    async readId3Tags(url) {
      try {
        const res = await fetch(url, { headers: { Range: "bytes=0-65535" } });
        if (!res.ok) return null;
        const buf = new Uint8Array(await res.arrayBuffer());
        if (buf.length < 10 || buf[0] !== 0x49 || buf[1] !== 0x44 || buf[2] !== 0x33) {
          return null;
        }
        const ver = buf[3];
        const tagSize =
          ((buf[6] & 0x7f) << 21) |
          ((buf[7] & 0x7f) << 14) |
          ((buf[8] & 0x7f) << 7) |
          (buf[9] & 0x7f);
        const end = Math.min(buf.length, 10 + tagSize);
        let offset = 10;
        const out = {};

        const decodeFrame = (slice) => {
          if (!slice.length) return "";
          const enc = slice[0];
          const data = slice.subarray(1);
          let txt = "";
          if (enc === 1 || enc === 2) {
            const le = enc === 1 && data[0] === 0xff && data[1] === 0xfe;
            const be = enc === 2 || (enc === 1 && data[0] === 0xfe && data[1] === 0xff);
            const start = enc === 1 && (le || be) ? 2 : 0;
            txt = new TextDecoder(le ? "utf-16le" : "utf-16be").decode(data.subarray(start));
          } else if (enc === 3) {
            txt = new TextDecoder("utf-8").decode(data);
          } else {
            txt = new TextDecoder("iso-8859-1").decode(data);
          }
          return txt.replace(/\0+$/g, "").trim();
        };

        while (offset + 10 <= end) {
          const id = String.fromCharCode(
            buf[offset],
            buf[offset + 1],
            buf[offset + 2],
            buf[offset + 3]
          );
          if (!/^[A-Z0-9]{4}$/.test(id)) break;
          const size =
            ver >= 4
              ? ((buf[offset + 4] & 0x7f) << 21) |
                ((buf[offset + 5] & 0x7f) << 14) |
                ((buf[offset + 6] & 0x7f) << 7) |
                (buf[offset + 7] & 0x7f)
              : ((buf[offset + 4] << 24) |
                  (buf[offset + 5] << 16) |
                  (buf[offset + 6] << 8) |
                  buf[offset + 7]) >>>
                0;
          if (!size || offset + 10 + size > end) break;
          const payload = buf.subarray(offset + 10, offset + 10 + size);
          if (id === "TIT2") out.title = decodeFrame(payload);
          else if (id === "TPE1" && !out.artist) out.artist = decodeFrame(payload);
          else if (id === "TPE2" && !out.artist) out.artist = decodeFrame(payload);
          offset += 10 + size;
        }
        return out.title || out.artist ? out : null;
      } catch {
        return null;
      }
    }

    currentTrack() {
      return (
        this.tracks[this.index] || {
          title: "Jezioro szczęścia",
          artist: "Bajm",
          audioUrl: "./assets/musik/Jezioro szczęścia.mp3",
        }
      );
    }

    loadTrack(idx, autoPlay) {
      this.stopAudio();
      if (!this.tracks.length) return;
      this.index = (idx + this.tracks.length) % this.tracks.length;
      this.elapsed = 0;
      const track = this.currentTrack();

      const titleEl = $("music-title");
      const artistEl = $("music-artist");
      const totalEl = $("music-time-total");
      if (titleEl) titleEl.textContent = track.title || "track";
      if (artistEl) artistEl.textContent = track.artist || "BruitX";
      if (totalEl) totalEl.textContent = "0:00";

      this.updateTimeUI();
      if (autoPlay) this.play();
    }

    ensureAudioEl() {
      if (this.audioEl) return this.audioEl;
      this.audioEl = new Audio();
      this.audioEl.preload = "metadata";
      this.audioEl.addEventListener("ended", () => this.next());
      this.audioEl.addEventListener("loadedmetadata", () => {
        const totalEl = $("music-time-total");
        if (totalEl && Number.isFinite(this.audioEl.duration)) {
          totalEl.textContent = formatTime(this.audioEl.duration);
        }
      });
      this.audioEl.addEventListener("error", async () => {
        if (this.retriedDiscovery) {
          this.pause();
          const artistEl = $("music-artist");
          if (artistEl) artistEl.textContent = "Put .mp3 into assets/musik/";
          showToast("Keine .mp3 in assets/musik/ gefunden");
          return;
        }
        this.retriedDiscovery = true;
        const found = await this.tryDiscoverTracks();
        if (found) {
          this.play();
        } else {
          this.pause();
          const artistEl = $("music-artist");
          if (artistEl) artistEl.textContent = "Put .mp3 into assets/musik/";
          showToast("Lege eine .mp3 in assets/musik/ ab");
        }
      });
      return this.audioEl;
    }

    async play() {
      if (!this.discovered && this.discoveryPromise) {
        await this.discoveryPromise;
      }

      const track = this.currentTrack();
      if (!track.audioUrl) {
        this.startSynth();
        this.isPlaying = true;
        this.updatePlayUI();
        return;
      }

      const audio = this.ensureAudioEl();
      if (this.loadedUrl !== track.audioUrl) {
        this.loadedUrl = track.audioUrl;
        audio.src = track.audioUrl;
      }
      audio.volume = this.muted ? 0 : this.volume;

      this.isPlaying = true;
      this.updatePlayUI();

      audio.play().catch(() => {
        // Error handler handles missing files
      });

      clearInterval(this.timer);
      this.timer = setInterval(() => {
        if (!this.isPlaying || !this.audioEl) return;
        this.elapsed = this.audioEl.currentTime || 0;
        this.updateTimeUI();
      }, 250);
    }

    pause() {
      this.isPlaying = false;
      this.updatePlayUI();
      if (this.audioEl) this.audioEl.pause();
      this.stopSynth();
      clearInterval(this.timer);
    }

    stopAudio() {
      this.isPlaying = false;
      this.loadedUrl = null;
      this.updatePlayUI();
      if (this.audioEl) {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
      }
      this.stopSynth();
      clearInterval(this.timer);
    }

    togglePlay() {
      if (this.isPlaying) this.pause();
      else this.play();
    }

    prev() {
      this.loadTrack(this.index - 1, this.isPlaying);
    }

    next() {
      this.loadTrack(this.index + 1, this.isPlaying);
    }

    setVolume(val) {
      this.volume = Math.min(1, Math.max(0, val));
      if (this.volume > 0 && this.muted) this.muted = false;
      const effective = this.muted ? 0 : this.volume;
      if (this.audioEl) this.audioEl.volume = effective;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(
          effective * 0.22,
          this.ctx.currentTime,
          0.08
        );
      }
      this.updateVolumeHUD();
    }

    toggleMute() {
      this.muted = !this.muted;
      const effective = this.muted ? 0 : this.volume;
      if (this.audioEl) this.audioEl.volume = effective;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(
          effective * 0.22,
          this.ctx.currentTime,
          0.08
        );
      }
      this.updateVolumeHUD();
    }

    updateVolumeHUD() {
      const on = $("volume-icon-on");
      const off = $("volume-icon-off");
      const isSilent = this.muted || this.volume === 0;
      if (on) on.classList.toggle("hidden", isSilent);
      if (off) off.classList.toggle("hidden", !isSilent);
    }

    updatePlayUI() {
      const playIcon = $("play-icon");
      const pauseIcon = $("pause-icon");
      const eq = $("eq-bars");
      if (playIcon) playIcon.classList.toggle("hidden", this.isPlaying);
      if (pauseIcon) pauseIcon.classList.toggle("hidden", !this.isPlaying);
      if (eq) eq.classList.toggle("is-playing", this.isPlaying);
    }

    updateTimeUI() {
      const track = this.currentTrack();
      const dur =
        this.audioEl && this.audioEl.duration
          ? this.audioEl.duration
          : track.durationSeconds || 120;
      const curEl = $("music-time-current");
      const progEl = $("music-progress");
      if (curEl) curEl.textContent = formatTime(this.elapsed);
      if (progEl) {
        progEl.value = String(Math.min(100, (this.elapsed / dur) * 100));
      }
    }

    startSynth() {
      this.stopSynth();
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }

      const ctx = this.ctx;
      this.masterGain = ctx.createGain();
      const effective = this.muted ? 0 : this.volume;
      this.masterGain.gain.value = effective * 0.22;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 780;
      filter.Q.value = 1.1;

      filter.connect(this.masterGain);
      this.masterGain.connect(ctx.destination);
      this.filterNode = filter;

      // Dark atmospheric minor-9th chord progression
      const progressions = [
        [
          [110.0, 164.81, 196.0, 246.94], // Am9
          [87.31, 130.81, 164.81, 220.0], // Fmaj7
          [98.0, 146.83, 196.0, 246.94], // G6
          [82.41, 123.47, 164.81, 196.0], // Em7
        ],
        [
          [92.5, 138.59, 185.0, 220.0], // F#m7
          [73.42, 110.0, 146.83, 185.0], // Dmaj7
          [82.41, 123.47, 164.81, 207.65], // Emaj
          [69.3, 103.83, 138.59, 164.81], // C#m7
        ],
      ];

      const chords = progressions[this.index % progressions.length];
      this.chordStep = 0;

      const playChord = () => {
        if (!this.isPlaying || !this.ctx || !this.filterNode) return;
        const notes = chords[this.chordStep % chords.length];
        this.chordStep++;
        const now = ctx.currentTime;

        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = i === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(freq, now);
          osc.detune.setValueAtTime((i - 1.5) * 4, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(
            i === 0 ? 0.35 : 0.16,
            now + 1.1
          );
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.3);

          osc.connect(gain);
          gain.connect(this.filterNode);
          osc.start(now);
          osc.stop(now + 4.4);
        });
      };

      playChord();
      this.synthInterval = setInterval(playChord, 3800);
    }

    stopSynth() {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
      if (this.masterGain && this.ctx) {
        try {
          this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
        } catch {
          // ignore
        }
      }
    }
  }

  const music = new MusicController();

  // =========================================================================
  // Splash Screen
  // =========================================================================
  function initSplash() {
    const splash = $("splash-screen");
    const splashText = $("splash-text");
    if (!splash) return;

    if (splashText && cfg.splash?.text) {
      splashText.textContent = cfg.splash.text;
    }

    if (cfg.splash?.enabled === false) {
      splash.classList.add("is-dismissed");
      return;
    }

    const enter = () => {
      if (state.entered) return;
      state.entered = true;
      splash.classList.add("is-dismissed");
      if (cfg.music?.enabled !== false && cfg.music?.autoplayOnEnter !== false) {
        music.play();
      }
    };

    splash.addEventListener("click", enter);
    splash.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        enter();
      }
    });
  }

  // =========================================================================
  // Background Particles & Cursor Trail + 3D Tilt
  // =========================================================================
  function initCanvasAndMotion() {
    const canvas = $("bg-canvas");
    const ctx = canvas?.getContext("2d");
    const mode = cfg.theme?.particleMode || "stars";
    const trailEnabled = cfg.theme?.cursorTrail !== false;

    const particles = [];
    const sparkles = [];
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    if (mode !== "none") {
      const count = Math.min(85, Math.floor((width * height) / 18000));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: mode === "snow" ? Math.random() * 2.2 + 0.8 : Math.random() * 1.6 + 0.5,
          vx: (Math.random() - 0.5) * (mode === "snow" ? 0.35 : 0.2),
          vy:
            mode === "snow"
              ? Math.random() * 0.65 + 0.25
              : (Math.random() - 0.5) * 0.22,
          alpha: Math.random() * 0.55 + 0.15,
        });
      }
    }

    const accentRgb =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--accent-rgb")
        .trim() || "56, 232, 214";

    function renderLoop() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        ctx.fill();
      }

      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.032;
        if (s.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${accentRgb}, ${s.life * 0.75})`;
        ctx.fill();
      }

      requestAnimationFrame(renderLoop);
    }

    if (ctx) renderLoop();

    // Pointer enhancements (desktop fine pointer only)
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!isFinePointer || reducedMotion) return;

    const cursor = $("custom-cursor");
    const card = $("profile-card");
    const tiltAnchor = card?.parentElement;
    const glare = $("card-glare");
    const rim = $("glass-rim");
    document.body.classList.add("custom-cursor-active");

    let cursorVisible = false;

    // Continuous, silky-smooth 3D tilt & liquid specular reflection
    const tilt = {
      curX: 0,
      curY: 0,
      tgtX: 0,
      tgtY: 0,
      glareX: 50,
      glareY: 30,
      tgtGlareX: 50,
      tgtGlareY: 30,
      glareOp: 0,
      tgtGlareOp: 0,
      rimAngle: 315,
      tgtRimAngle: 315,
    };

    const showCursor = (x, y) => {
      if (!cursor) return;
      if (!cursorVisible) {
        cursorVisible = true;
        cursor.style.opacity = "1";
      }
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const resetTilt = () => {
      tilt.tgtX = 0;
      tilt.tgtY = 0;
      tilt.tgtGlareOp = 0;
    };

    const hideCursor = () => {
      if (!cursor) return;
      cursorVisible = false;
      cursor.style.opacity = "0";
      cursor.classList.remove("is-hover", "is-pressed");
      resetTilt();
    };

    const handlePointerMove = (x, y) => {
      showCursor(x, y);

      if (trailEnabled && Math.random() < 0.35) {
        sparkles.push({
          x,
          y,
          r: Math.random() * 2 + 0.9,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8,
          life: 0.9,
        });
      }

      if (card && tiltAnchor && cfg.theme?.tilt3D !== false && state.entered) {
        const rect = tiltAnchor.getBoundingClientRect();
        const inside =
          x >= rect.left &&
          x <= rect.right &&
          y >= rect.top &&
          y <= rect.bottom;

        if (!inside) {
          resetTilt();
          return;
        }

        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const nx = Math.max(-1, Math.min(1, (x - cx) / (rect.width / 2)));
        const ny = Math.max(-1, Math.min(1, (y - cy) / (rect.height / 2)));

        tilt.tgtX = -ny * 9.5;
        tilt.tgtY = nx * 11;

        const angleDeg = (Math.atan2(y - cy, x - cx) * 180) / Math.PI + 90;
        tilt.tgtRimAngle = angleDeg;
        tilt.tgtGlareX = ((x - rect.left) / rect.width) * 100;
        tilt.tgtGlareY = ((y - rect.top) / rect.height) * 100;
        tilt.tgtGlareOp = 0.72;
      }
    };

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType && e.pointerType !== "mouse") return;
        handlePointerMove(e.clientX, e.clientY);
      },
      { passive: true }
    );

    const animateTilt = () => {
      if (card && cfg.theme?.tilt3D !== false) {
        const ease = 0.09;
        tilt.curX += (tilt.tgtX - tilt.curX) * ease;
        tilt.curY += (tilt.tgtY - tilt.curY) * ease;
        tilt.glareX += (tilt.tgtGlareX - tilt.glareX) * ease;
        tilt.glareY += (tilt.tgtGlareY - tilt.glareY) * ease;
        tilt.glareOp += (tilt.tgtGlareOp - tilt.glareOp) * ease;

        let diff = ((tilt.tgtRimAngle - tilt.rimAngle + 540) % 360) - 180;
        tilt.rimAngle += diff * ease;

        card.style.transform = `perspective(1000px) rotateX(${tilt.curX.toFixed(
          3
        )}deg) rotateY(${tilt.curY.toFixed(3)}deg)`;

        const shadowX = (-tilt.curY * 1.4).toFixed(1);
        const shadowY = (26 + tilt.curX * 1.2).toFixed(1);
        card.style.setProperty("--shadow-x", `${shadowX}px`);
        card.style.setProperty("--shadow-y", `${shadowY}px`);

        if (rim) {
          rim.style.setProperty("--rim-angle", `${tilt.rimAngle.toFixed(1)}deg`);
        }

        if (glare) {
          glare.style.setProperty("--glare-x", `${tilt.glareX.toFixed(1)}%`);
          glare.style.setProperty("--glare-y", `${tilt.glareY.toFixed(1)}%`);
          glare.style.setProperty("--glare-op", tilt.glareOp.toFixed(3));
        }
      }
      requestAnimationFrame(animateTilt);
    };
    requestAnimationFrame(animateTilt);

    window.addEventListener("pointerdown", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      showCursor(e.clientX, e.clientY);
      cursor?.classList.add("is-pressed");
    });

    window.addEventListener("pointerup", () => {
      cursor?.classList.remove("is-pressed");
    });

    document.addEventListener("mouseleave", hideCursor);
    window.addEventListener("blur", hideCursor);

    document.addEventListener("mouseover", (e) => {
      const interactive = e.target.closest('a, button, input, [role="button"]');
      cursor?.classList.toggle("is-hover", Boolean(interactive));
    });
  }

  // =========================================================================
  // Copy Buttons
  // =========================================================================
  function initCopyActions() {
    $("copy-handle-btn")?.addEventListener("click", () => {
      copyText(state.username, `@${state.username}`);
    });
    $("copy-id-btn")?.addEventListener("click", () => {
      copyText(userId, `ID ${userId}`);
    });
  }

  // =========================================================================
  // Boot
  // =========================================================================
  applyTheme();
  renderProfileUI();
  renderStaticSections();
  initSplash();
  music.init();
  initBioTypewriter();
  initAnimatedTitle();
  initCanvasAndMotion();
  initCopyActions();
  fetchDiscordProfile();
})();
