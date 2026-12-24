(function () {
  "use strict";

  const config = window.CMA_CONFIG || {};
  const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref"];

  function readAttribution() {
    const params = new URLSearchParams(window.location.search);
    let stored = {};
    try {
      stored = JSON.parse(window.sessionStorage.getItem("cma_utm") || "{}");
    } catch (_) {}

    let changed = false;
    UTM_KEYS.forEach((key) => {
      const val = params.get(key);
      if (val) {
        stored[key] = val;
        changed = true;
      }
    });
    if (changed) {
      try {
        window.sessionStorage.setItem("cma_utm", JSON.stringify(stored));
      } catch (_) {}
    }
    return stored;
  }

  function appendAttribution(baseUrl, utm) {
    try {
      const url = new URL(baseUrl);
      Object.entries(utm).forEach(([k, v]) => {
        if (v && !url.searchParams.has(k)) url.searchParams.set(k, v);
      });
      return url.toString();
    } catch (_) {
      return baseUrl;
    }
  }

  function injectAnalyticsProviders() {
    if (config.CF_BEACON_TOKEN) {
      const s = document.createElement("script");
      s.defer = true;
      s.src = "https://static.cloudflareinsights.com/beacon.min.js";
      s.setAttribute("data-cf-beacon", JSON.stringify({ token: config.CF_BEACON_TOKEN }));
      document.head.appendChild(s);
    }

    if (config.GOATCOUNTER_ENDPOINT) {
      window.goatcounter = window.goatcounter || {};
      window.goatcounter.endpoint = config.GOATCOUNTER_ENDPOINT;
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://gc.zgo.at/count.js";
      s.setAttribute("data-goatcounter", config.GOATCOUNTER_ENDPOINT);
      document.head.appendChild(s);
    }

    if (config.GA4_MEASUREMENT_ID) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", config.GA4_MEASUREMENT_ID, { anonymize_ip: true });
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.GA4_MEASUREMENT_ID)}`;
      document.head.appendChild(s);
    }
  }

  function trackEvent(name, detail = {}) {
    const payload = {
      event: name,
      path: window.location.pathname,
      referrer: document.referrer || "",
      utm: attribution,
      ts: Date.now(),
      ...detail
    };

    if (typeof window.gtag === "function") {
      window.gtag("event", name, detail);
    }

    if (window.goatcounter && typeof window.goatcounter.count === "function") {
      try {
        window.goatcounter.count({
          path: `event/${name}${detail.label ? "/" + detail.label : ""}`,
          title: name,
          event: true
        });
      } catch (_) {}
    }

    if (config.ANALYTICS_ENDPOINT) {
      const body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        navigator.sendBeacon(config.ANALYTICS_ENDPOINT, new Blob([body], { type: "text/plain;charset=UTF-8" }));
      } else {
        fetch(config.ANALYTICS_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body,
          keepalive: true
        }).catch(() => {});
      }
    }
  }

  const attribution = readAttribution();

  function setCheckoutLinks() {
    const buyBase = config.GUMROAD_URL || "https://anhphongit.gumroad.com/l/claude-multi-account";
    const affBase = config.AFFILIATE_URL || "https://anhphongit.gumroad.com/affiliates";

    document.querySelectorAll("[data-cma-buy]").forEach((link) => {
      link.href = appendAttribution(buyBase, attribution);
      link.addEventListener("click", () => {
        trackEvent("buy_click", { label: link.dataset.cmaSlot || "buy" });
      });
    });

    document.querySelectorAll("[data-cma-affiliate]").forEach((link) => {
      link.href = appendAttribution(affBase, attribution);
      link.addEventListener("click", () => {
        trackEvent("affiliate_click", { label: "affiliate" });
      });
    });
  }

  function setupDemoPlayer() {
    const video = document.getElementById("cmaDemoVideo");
    if (!video) return;

    let playTracked = false;
    video.addEventListener("play", () => {
      if (!playTracked) {
        playTracked = true;
        trackEvent("video_play", { label: "hero_demo" });
      }
    });

    const buttons = Array.from(document.querySelectorAll("[data-video-seek]"));
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const sec = Number(btn.dataset.videoSeek || 0);
        video.currentTime = sec;
        video.play().catch(() => {});
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        trackEvent("video_chapter", { label: btn.dataset.chapter || String(sec) });
      });
    });

    video.addEventListener("timeupdate", () => {
      const t = video.currentTime;
      let active = buttons[0];
      for (const btn of buttons) {
        if (t >= Number(btn.dataset.videoSeek || 0)) active = btn;
      }
      buttons.forEach((b) => b.classList.toggle("is-active", b === active));
    });
  }

  function setupLightbox() {
    const dialog = document.getElementById("cmaLightbox");
    const img = document.getElementById("cmaLightboxImg");
    const caption = document.getElementById("cmaLightboxCaption");
    const closeBtn = document.getElementById("cmaLightboxClose");
    if (!dialog || !img || !caption) return;

    function close() {
      dialog.hidden = true;
      document.body.style.overflow = "";
    }

    document.querySelectorAll("[data-zoom-src]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        img.src = trigger.dataset.zoomSrc;
        img.alt = trigger.dataset.zoomCaption || "";
        caption.textContent = trigger.dataset.zoomCaption || "";
        dialog.hidden = false;
        document.body.style.overflow = "hidden";
        trackEvent("screenshot_zoom", { label: trigger.dataset.zoomId || "ui" });
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", close);
    dialog.addEventListener("click", (ev) => {
      if (ev.target === dialog) close();
    });
    window.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && !dialog.hidden) close();
    });
  }

  function setupCopyButtons() {
    document.querySelectorAll("[data-copy]").forEach((button) => {
      button.addEventListener("click", async () => {
        const target = document.querySelector(button.dataset.copy);
        if (!target) return;
        try {
          await navigator.clipboard.writeText(target.textContent.trim());
          button.textContent = "Copied";
          window.setTimeout(() => { button.textContent = "Copy"; }, 1600);
        } catch (_) {
          button.textContent = "Select text";
        }
      });
    });
  }

  injectAnalyticsProviders();
  setCheckoutLinks();
  setupDemoPlayer();
  setupLightbox();
  setupCopyButtons();
  trackEvent("pageview");
})();
