/* Video editor portfolio template — interactions (vanilla JS, no libraries) */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const FPS = 25;

  const tc = (sec) => {
    const s = Math.max(0, sec);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60), f = Math.floor((s % 1) * FPS);
    return [h, m, x, f].map((n) => String(n).padStart(2, "0")).join(":");
  };

  /* ------------------------------------------------------------------ data */
  const DRIVE = (id) => `https://drive.google.com/file/d/${id}/preview`;
  /* ✏️ EDIT your work here.
     n    = number of the preview files: assets/posters/NN.webp (still) and assets/clips/NN.mp4 (short silent loop)
     id   = Google Drive file id (the part after /file/d/ in a share link). The full video opens from Drive.
     src  = OR a local video file to play instead of Drive (used in this demo so it works offline).
     cat  = reel filter: talk | series | ai | vo  (match the filter buttons in index.html) */
  const LONG = [
    { n: 1, title: "Documentary Title", kind: "Documentary · 2025", dur: "21:43", tags: ["Edit", "Animation", "Titles"], src: "assets/clips/01.mp4" },
    { n: 2, title: "Series Name · Ch. 01", kind: "Documentary series", dur: "23:43", tags: ["Edit", "Titles", "Colour"], src: "assets/clips/02.mp4" },
    { n: 3, title: "Series Name · Ch. 02", kind: "Documentary series", dur: "22:04", tags: ["Edit", "PIP layout", "Sound"], src: "assets/clips/03.mp4" },
    { n: 4, title: "Series Name · Ch. 03", kind: "Documentary series", dur: "23:53", tags: ["Edit", "B-roll", "Logo reveal"], src: "assets/clips/04.mp4" },
    { n: 5, title: "Title Promo", kind: "Promo · 2024", dur: "04:58", tags: ["Animation", "3D titles"], src: "assets/clips/05.mp4" },
    { n: 6, title: "YouTube Episode", kind: "YouTube", dur: "10:19", tags: ["Edit", "VFX background", "Branding"], src: "assets/clips/06.mp4" },
    { n: 7, title: "In Conversation — Part 01", kind: "Podcast interview", dur: "14:59", tags: ["Multi-cam", "Audio"], src: "assets/clips/07.mp4" },
    { n: 8, title: "In Conversation — Part 02", kind: "Podcast interview", dur: "32:38", tags: ["Multi-cam", "Audio"], src: "assets/clips/08.mp4" },
  ];
  const REELS = [
    { n: 9, title: "Series Reel 01", cat: "series", kind: "Series", dur: "1:09" },
    { n: 10, title: "Studio Talk", cat: "talk", kind: "Talking head", dur: "1:36" },
    { n: 11, title: "AI Story 01", cat: "ai", kind: "AI story", dur: "2:03" },
    { n: 12, title: "Voice-over 01", cat: "vo", kind: "Voice-over", dur: "1:29" },
    { n: 13, title: "Series Reel 02", cat: "series", kind: "Series", dur: "0:53" },
    { n: 14, title: "B-Roll Talk", cat: "talk", kind: "Talking head", dur: "1:23" },
    { n: 15, title: "AI Story 02", cat: "ai", kind: "AI story", dur: "1:38" },
    { n: 16, title: "Voice-over 02", cat: "vo", kind: "Voice-over", dur: "1:29" },
    { n: 17, title: "Promo Reel", cat: "series", kind: "Promo", dur: "0:57" },
    { n: 18, title: "Voice-over 03", cat: "vo", kind: "Voice-over", dur: "1:06" },
    { n: 19, title: "Series Reel 03", cat: "series", kind: "Series", dur: "0:39" },
    { n: 20, title: "Voice-over 04", cat: "vo", kind: "Voice-over", dur: "0:39" },
    { n: 21, title: "Voice-over 05", cat: "vo", kind: "Voice-over", dur: "1:21" },
    { n: 22, title: "Series Reel 04", cat: "series", kind: "Series", dur: "0:40" },
    { n: 23, title: "Voice-over 06", cat: "vo", kind: "Voice-over", dur: "1:47" },
    { n: 24, title: "Voice-over 07", cat: "vo", kind: "Voice-over", dur: "1:51" },
  ].map((r) => ({ ...r, src: r.id ? undefined : `assets/clips/${String(r.n).padStart(2, "0")}.mp4` }));
  const pad2 = (n) => String(n).padStart(2, "0");
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const poster = (n) => `assets/posters/${pad2(n)}.webp`;
  const clip = (n) => `assets/clips/${pad2(n)}.mp4`;

  /* ------------------------------------------------------------------ build DOM */
  // hero film strip
  const stripTrack = $("#stripTrack");
  const stripSet = [1, 12, 6, 11, 2, 16, 9, 7, 4, 18, 15, 3, 20, 13];
  stripTrack.innerHTML = [...stripSet, ...stripSet].map((n) => `<div class="strip__cell"><img src="${poster(n)}" alt="" loading="lazy" decoding="async"></div>`).join("");

  // long-form cards
  const filmTrack = $("#filmTrack");
  filmTrack.innerHTML = LONG.map((w, i) => `
    <a class="fcard" href="${w.src || `https://drive.google.com/file/d/${w.id}/view`}" data-play="${w.id || ""}"${w.src ? ` data-local="${w.src}"` : ""} data-title="${w.title}" data-sub="${w.kind} · ${w.dur}" data-cursor="play" data-auto>
      <img src="${poster(w.n)}" alt="${w.title}" loading="lazy" decoding="async">
      <video muted loop playsinline preload="none" data-src="${clip(w.n)}"></video>
      <span class="fcard__num">${pad2(i + 1)}</span>
      <span class="fcard__dur">${w.dur}</span>
      <div class="fcard__meta"><small>${w.kind}</small><h3>${w.title}</h3><p>${w.tags.map((t) => `<span>${t}</span>`).join("")}</p></div>
      <span class="fcard__play" aria-hidden="true">▶</span>
    </a>`).join("");
  $("#filmTotal").textContent = pad2(LONG.length);

  // reels
  const reelGrid = $("#reelGrid");
  reelGrid.innerHTML = REELS.map((w) => `
    <a class="rcard" href="${w.src || `https://drive.google.com/file/d/${w.id}/view`}" data-cat="${w.cat}" data-play="${w.id || ""}"${w.src ? ` data-local="${w.src}"` : ""} data-vertical data-title="${w.title}" data-sub="${w.kind} · ${w.dur}" data-cursor="play" data-auto>
      <img src="${poster(w.n)}" alt="${w.title} — ${w.kind}" loading="lazy" decoding="async">
      <video muted loop playsinline preload="none" data-src="${clip(w.n)}"></video>
      <div class="rcard__top"><span class="rcard__live"><span class="rec-dot"></span>PLAYING</span><span>${w.dur}</span></div>
      <div class="rcard__meta"><small>${w.kind}</small><h3>${w.title}</h3></div>
      <div class="rcard__bar"><i></i></div>
    </a>`).join("");

  // split text into chars
  $$("[data-split]").forEach((el) => {
    const t = el.textContent;
    el.setAttribute("aria-label", t);
    el.innerHTML = [...t].map((c, i) => `<span class="ch" aria-hidden="true" style="--i:${i}">${c === " " ? "&nbsp;" : c}</span>`).join("");
  });
  $$(".selbox .h").forEach((h, i) => h.style.setProperty("--hd", `${i * 0.06}s`));

  /* ------------------------------------------------------------------ preloader */
  const loader = $("#loader");
  const heroVideo = $("#heroVideo");
  const start = performance.now();
  let loadPct = 0;
  const minTime = reduce ? 0 : 1700;
  const ready = new Promise((res) => {
    let done = false;
    const fin = () => { if (!done) { done = true; res(); } };
    if (heroVideo.readyState >= 3) fin();
    heroVideo.addEventListener("canplay", fin, { once: true });
    window.addEventListener("load", fin, { once: true });
    setTimeout(fin, 4500);
  });
  let loaded = false;
  ready.then(() => (loaded = true));
  (function tick(now) {
    const t = now - start;
    const target = loaded ? 100 : Math.min(90, (t / minTime) * 90);
    loadPct = lerp(loadPct, target, 0.12);
    $("#loaderBar").style.width = loadPct + "%";
    $("#loaderTc").textContent = tc((loadPct / 100) * 3.2);
    if (loaded && t >= minTime && loadPct > 99) return openCurtain();
    requestAnimationFrame(tick);
  })(start);

  function openCurtain() {
    loader.classList.add("is-clap");
    setTimeout(() => {
      loader.classList.add("is-out");
      document.body.classList.remove("is-loading");
      document.body.classList.add("is-ready");
      document.dispatchEvent(new Event("gs:ready"));
      heroVideo.play().catch(() => {});
      setTimeout(() => loader.classList.add("is-gone"), 1200);
    }, reduce ? 0 : 520);
  }

  /* ------------------------------------------------------------------ reveal on view */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      if (e.target.matches("[data-count]")) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  $$("[data-reveal], [data-count]").forEach((el) => io.observe(el));

  function countUp(el) {
    const end = +el.dataset.count, t0 = performance.now(), d = 1400;
    (function f(now) {
      const p = clamp((now - t0) / d);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }

  /* ------------------------------------------------------------------ autoplay previews in view */
  const vio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const card = e.target, v = $("video", card);
      if (!v) return;
      if (e.isIntersecting) {
        if (!v.src) v.src = v.dataset.src;
        v.play().then(() => card.classList.add("is-playing")).catch(() => {});
      } else {
        v.pause();
        card.classList.remove("is-playing");
      }
    });
  }, { threshold: 0.55 });
  $$("[data-auto]").forEach((c) => vio.observe(c));

  // reel progress bars follow their loop
  $$(".rcard").forEach((c) => {
    const v = $("video", c), bar = $(".rcard__bar i", c);
    v.addEventListener("timeupdate", () => { if (v.duration) bar.style.width = (v.currentTime / v.duration) * 100 + "%"; });
  });

  // 3D tilt on reel cards
  if (fine && !reduce) {
    $$(".rcard").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 14 + "deg");
        c.style.setProperty("--rx", -((e.clientY - r.top) / r.height - 0.5) * 14 + "deg");
      });
      c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    });
  }

  // filters
  $$(".filter").forEach((b) => b.addEventListener("click", () => {
    $$(".filter").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-selected", x === b); });
    const f = b.dataset.filter;
    $$(".rcard").forEach((c, i) => {
      const show = f === "all" || c.dataset.cat === f;
      c.classList.toggle("is-hidden", !show);
      if (show && !reduce) c.animate([{ opacity: 0, transform: "translateY(30px) scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: (i % 4) * 60, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    });
  }));

  /* ------------------------------------------------------------------ player modal */
  const player = $("#player"), frame = $("#playerFrame");
  function openPlayer({ id, yt, local, title, sub, vertical }) {
    const src = yt ? `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1` : DRIVE(id);
    frame.innerHTML = local
      ? `<video src="${local}" controls autoplay playsinline loop></video>`
      : `<iframe src="${src}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" title="${esc(title)}"></iframe>`;
    $("#playerTitle").textContent = title;
    $("#playerSub").textContent = sub || "";
    player.classList.toggle("is-vertical", !!vertical);
    player.showModal();
  }
  function closePlayer() { player.close(); }
  player.addEventListener("close", () => (frame.innerHTML = ""));
  player.addEventListener("click", (e) => { if (e.target === player) closePlayer(); });
  $("#playerClose").addEventListener("click", closePlayer);
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-play]");
    if (!a || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    openPlayer({ id: a.dataset.play, yt: a.dataset.yt, local: a.dataset.local, title: a.dataset.title, sub: a.dataset.sub, vertical: a.hasAttribute("data-vertical") });
  });

  /* ------------------------------------------------------------------ EXPERIENCE: YouTube channels */
  const CH = window.CHANNELS || [];
  const fmtViews = (n) => n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 >= 5e4 ? 1 : 0).replace(/\.0$/, "") + "M" : n >= 1e3 ? Math.round(n / 1e3) + "K" : String(n);
  const ytAttrs = (x, ch, vertical) =>
    `href="https://www.youtube.com/${vertical ? "shorts/" : "watch?v="}${x.id}" data-play ${x.src ? `data-local="${x.src}"` : `data-yt="${x.id}"`} ${vertical ? "data-vertical" : ""} data-title="${esc(x.t)}" data-sub="${esc(ch.name)} · ${fmtViews(x.v)} views" data-cursor="play"`;

  if (CH.length) {
    // channel cards
    $("#chGrid").innerHTML = CH.map((c) => {
      const top = Math.max(...c.videos.map((x) => x.v), ...c.shorts.map((x) => x.v));
      return `
      <article class="chcard" data-ch="${c.key}" role="button" tabindex="0" aria-label="Open ${esc(c.name)} top work" data-cursor="play">
        <div class="chcard__banner" style="background-image:url(${c.banner})"><span class="chcard__rec"><span class="rec-dot"></span>EDITING SINCE ${c.since}</span></div>
        <div class="chcard__body">
          <div class="chcard__id"><img class="chcard__logo" src="${c.logo}" alt="${esc(c.name)} logo"><div class="chcard__name"><h3>${esc(c.name)}</h3><p>${c.handle}</p></div></div>
          <p class="chcard__tag">${esc(c.tagline)}</p>
          <div class="chcard__years"><b>${c.since} — ${c.until}</b>${c.until - c.since + 1} years · weekly uploads</div>
          <div class="chcard__roles"><span>Video editing</span><span>Shorts</span><span>Thumbnails</span><span>Titles &amp; animation</span></div>
          <div class="chcard__stats">
            <div><b>${c.longCount.toLocaleString("en-IN")}</b><span>Videos · ${c.until - c.since + 1} yrs</span></div>
            <div><b>${c.shortsCount.toLocaleString("en-IN")}</b><span>Shorts</span></div>
            <div><b>${fmtViews(top)}</b><span>Top views</span></div>
          </div>
          <div class="chcard__peek">${c.videos.slice(0, 4).map((x) => `<img src="assets/yt/${x.id}.webp" alt="" loading="lazy">`).join("")}</div>
          <div class="chcard__cta"><span class="chcard__open">Open top work <i>→</i></span><a class="chcard__yt" href="${c.url}" target="_blank" rel="noopener">YouTube ↗</a></div>
        </div>
      </article>`;
    }).join("");

    // headline numbers
    const all = CH.flatMap((c) => [...c.videos, ...c.shorts]);
    const total = all.reduce((s, x) => s + x.v, 0);
    $("#topShortViews").textContent = fmtViews(Math.max(...CH.flatMap((c) => c.shorts.map((x) => x.v))));
    $("#uploadCount").textContent = CH.reduce((s, c) => s + c.longCount + c.shortsCount, 0).toLocaleString("en-IN") + "+";

    // odometer: rolling digits like a timecode counter
    const odo = $("#odoViews");
    const odoText = (total / 1e6).toFixed(1) + "M+";
    odo.innerHTML = [...odoText].map((ch) => /\d/.test(ch)
      ? `<span class="odo__d"><i data-to="${ch}">${Array.from({ length: 20 }, (_, k) => `<span>${k % 10}</span>`).join("")}</i></span>`
      : `<span class="${ch === "." ? "odo__sep" : "odo__suf"}">${ch}</span>`).join("");
    odo.setAttribute("aria-label", `${odoText} views`);
    new IntersectionObserver(([e], ob) => {
      if (!e.isIntersecting) return;
      $$(".odo__d i", odo).forEach((col, k) => { col.style.transitionDelay = k * 0.12 + "s"; col.style.transform = `translateY(-${10 + +col.dataset.to}em)`; });
      ob.disconnect();
    }, { threshold: 0.6 }).observe(odo);

    // drawer
    const chan = $("#chan"), chanBody = $("#chanBody"), chanHead = $("#chanHead");
    let cur = null, tab = "videos";
    const meter = (v, max) => {
      const n = Math.max(1, Math.round((v / max) * 20));
      return `<div class="yt__meter" aria-hidden="true">${Array.from({ length: 20 }, (_, k) => `<i class="${k < n ? "on" : ""}${k >= 14 ? " hi" : ""}${k >= 18 ? " pk" : ""}"></i>`).join("")}</div>`;
    };
    function renderTab() {
      $$("#chanTabs button").forEach((b) => { const on = b.dataset.tab === tab; b.classList.toggle("is-on", on); b.setAttribute("aria-selected", on); });
      const c = cur;
      if (tab === "wall") {
        const items = [...c.videos.map((x) => [x, false]), ...c.shorts.map((x) => [x, true])];
        chanBody.innerHTML = `<div class="wall">${items.map(([x, v], i) => `<a ${ytAttrs(x, c, v)} style="--i:${i};--r:${((i * 37) % 7) - 3}deg"><img src="assets/yt/${x.id}.webp" alt="${esc(x.t)}" loading="lazy"></a>`).join("")}</div>`;
      } else {
        const list = c[tab], vertical = tab === "shorts", max = list[0] ? list[0].v : 1;
        chanBody.innerHTML = `<div class="ytgrid ${vertical ? "ytgrid--shorts" : ""}">${list.map((x, i) => `
          <a class="yt" ${ytAttrs(x, c, vertical)} style="--i:${i}">
            <div class="yt__thumb"><img src="assets/yt/${x.id}.webp" alt="" loading="lazy"><span class="yt__views">${fmtViews(x.v)} views</span>${x.d ? `<span class="yt__dur">${x.d}</span>` : ""}</div>
            <span class="yt__rank">${pad2(i + 1)}</span>
            <p class="yt__title">${esc(x.t)}</p>
            ${meter(x.v, max)}
          </a>`).join("")}</div>`;
      }
      chanBody.scrollTop = 0;
    }
    function openChan(key) {
      cur = CH.find((c) => c.key === key); tab = "videos";
      chanHead.style.backgroundImage = `url(${cur.banner})`;
      chanHead.innerHTML = `<img src="${cur.logo}" alt=""><div><h2>${esc(cur.name)}</h2><p>${cur.handle} · ${cur.since} — ${cur.until} · top ${cur.videos.length} by views</p></div><a href="${cur.url}" target="_blank" rel="noopener">Visit channel ↗</a>`;
      renderTab();
      chan.showModal();
      document.body.style.overflow = "hidden";
    }
    chan.addEventListener("close", () => (document.body.style.overflow = ""));
    $("#chanClose").addEventListener("click", () => chan.close());
    $("#chanTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { tab = b.dataset.tab; renderTab(); } });
    $("#chGrid").addEventListener("click", (e) => {
      if (e.target.closest(".chcard__yt")) return; // let the YouTube link open normally
      const card = e.target.closest(".chcard");
      if (card) openChan(card.dataset.ch);
    });
    $("#chGrid").addEventListener("keydown", (e) => {
      const card = e.target.closest(".chcard");
      if (card && e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openChan(card.dataset.ch); }
    });
  }
  const playReel = () => openPlayer({ local: "assets/reel/showreel.mp4", title: "Showreel 2026", sub: "Your Name" });
  $("#playReel").addEventListener("click", playReel);
  $("#heroKnock").addEventListener("click", playReel);
  $("#heroKnock").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); playReel(); } });

  /* ------------------------------------------------------------------ hero: video inside the letters (canvas) */
  const knock = $("#heroKnock"), word = $(".knock__word", knock);
  const cvs = document.createElement("canvas");
  cvs.className = "knock__canvas"; cvs.setAttribute("aria-hidden", "true");
  knock.prepend(cvs);
  const ctx = cvs.getContext("2d");
  const TEXT = "SHOWREEL", SKEW = Math.tan((-9 * Math.PI) / 180);
  let readyAt = 0, heroHover = false, heroVisible = true, fontOK = false;
  document.fonts.load('400 100px "Anton"').then(() => (fontOK = true)).catch(() => (fontOK = true));
  knock.addEventListener("pointerenter", () => (heroHover = true));
  knock.addEventListener("pointerleave", () => (heroHover = false));
  new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe(knock);
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);

  function drawKnock(now) {
    requestAnimationFrame(drawKnock);
    if (!heroVisible || !fontOK) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = knock.clientWidth, h = knock.clientHeight;
    if (cvs.width !== Math.round(w * dpr) || cvs.height !== Math.round(h * dpr)) { cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr); }
    const fs = parseFloat(getComputedStyle(word).fontSize);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.filter = "none";
    ctx.font = `400 ${fs}px Anton, Impact, sans-serif`;
    ctx.textBaseline = "alphabetic";
    const m = ctx.measureText(TEXT);
    const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    const base = (h + asc - desc) / 2 + desc;
    const x0 = (w - m.width) / 2 - SKEW * base;
    ctx.setTransform(dpr, 0, SKEW * dpr, dpr, 0, 0);
    ctx.fillStyle = "#fff";
    let x = x0;
    [...TEXT].forEach((c, i) => {
      const t = readyAt ? clamp((now - readyAt - 250 - i * 55) / 1000) : 0;
      const dy = reduce ? 0 : (1 - easeOut(t)) * h * 1.15;
      ctx.fillText(c, x, base + dy);
      x += ctx.measureText(c).width;
    });
    // paint the reel inside the letters
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-atop";
    if (heroVideo.readyState >= 2) {
      const vw = heroVideo.videoWidth, vh2 = heroVideo.videoHeight, s = Math.max(w / vw, h / vh2);
      ctx.globalAlpha = heroHover ? 1 : 0.8;
      ctx.filter = heroHover ? "none" : "grayscale(.4) contrast(1.15) brightness(1.3)";
      ctx.drawImage(heroVideo, (w - vw * s) / 2, (h - vh2 * s) / 2, vw * s, vh2 * s);
      ctx.filter = "none";
    }
    // warm sweep light
    ctx.globalAlpha = 0.35;
    const gx = ((now / 25) % (w * 2)) - w * 0.5;
    const g = ctx.createLinearGradient(gx - 180, 0, gx + 180, 0);
    g.addColorStop(0, "rgba(255,90,31,0)"); g.addColorStop(.5, "rgba(255,140,60,.9)"); g.addColorStop(1, "rgba(255,90,31,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }
  requestAnimationFrame(drawKnock);
  document.addEventListener("gs:ready", () => (readyAt = performance.now()));

  heroVideo.addEventListener("timeupdate", () => {
    if (heroVideo.duration) $("#heroProg").style.width = (heroVideo.currentTime / heroVideo.duration) * 100 + "%";
  });

  /* ------------------------------------------------------------------ nav */
  const nav = $("#nav"), burger = $("#burger"), mnav = $("#mnav");
  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") !== "true";
    burger.setAttribute("aria-expanded", open);
    mnav.classList.toggle("is-open", open);
  });
  $$("a", mnav).forEach((a) => a.addEventListener("click", () => { burger.setAttribute("aria-expanded", false); mnav.classList.remove("is-open"); }));
  $("#rewind").addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  const sections = $$("main section[id]");
  const navLinks = $$(".nav__links a");
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => navIO.observe(s));

  /* ------------------------------------------------------------------ THE EDIT: timeline build */
  const edit = $("#edit"), scrubVideo = $("#scrubVideo");
  const laneV1 = $("#laneV1"), laneV2 = $("#laneV2"), laneA1 = $("#laneA1"), laneA2 = $("#laneA2");
  const V1 = [ // [start%, width%, poster n, label, revealAt]
    [0, 9, 1, "doc_open", 0.02], [9, 6, 12, "vo_01", 0.05], [15, 8, 6, "yt_ep", 0.08], [23, 6, 16, "broll", 0.11],
    [29, 8, 2, "ch01_title", 0.14], [37, 5, 11, "ai_story", 0.17], [42, 8, 4, "ch03", 0.2], [50, 6, 18, "cutaway", 0.23],
    [56, 7, 7, "podcast", 0.26], [63, 6, 9, "series", 0.29], [69, 6, 15, "ai_02", 0.32], [75, 7, 3, "ch02_pip", 0.35],
    [82, 6, 20, "vo_04", 0.37], [88, 12, 5, "title_end", 0.39],
  ];
  const V2 = [[3, 14, "Title: SHOWREEL", 0.42], [29, 10, "Lower third", 0.46], [52, 12, "Logo reveal", 0.5], [80, 18, "End card", 0.54]];
  const A1 = [[0, 46, "VO_take3.wav", 0.82], [50, 50, "VO_take5.wav", 0.85]];
  const A2 = [[0, 100, "music_cinematic.mp3", 0.88]];
  const bars = (n) => Array.from({ length: n }, () => `<i style="--h:${20 + Math.random() * 70}%"></i>`).join("");
  laneV1.innerHTML = V1.map(([l, w, n, lab, at]) => `<div class="clip clip--v" data-at="${at}" style="left:${l}%;width:${w}%;background-image:url(${poster(n)})"><span>${lab}</span></div>`).join("");
  laneV2.innerHTML = V2.map(([l, w, lab, at]) => `<div class="clip clip--fx" data-at="${at}" style="left:${l}%;width:${w}%">${lab}</div>`).join("");
  laneA1.innerHTML = A1.map(([l, w, lab, at]) => `<div class="clip clip--a" data-at="${at}" style="left:${l}%;width:${w}%" title="${lab}">${bars(60)}</div>`).join("");
  laneA2.innerHTML = A2.map(([l, w, lab, at]) => `<div class="clip clip--m" data-at="${at}" style="left:${l}%;width:${w}%" title="${lab}">${bars(120)}</div>`).join("");
  const clips = $$(".clip", edit);
  const waveBars = $$(".clip--a i, .clip--m i", edit);
  const ruler = $("#tlRuler");
  ruler.innerHTML = Array.from({ length: 9 }, (_, i) => `<span style="left:${i * 12.5}%">00:${pad2(Math.round(i * 2.2))}</span>`).join("");
  const steps = $$("#steps li");
  const lutTag = $("#lutTag"), lower = $("#lowerThird"), renderBox = $("#renderBox"), renderBar = $("#renderBar"), renderPct = $("#renderPct");
  const tlHead = $("#tlHead"), tlLane = $(".tl__lane", edit), tlTc = $("#tlTc"), monTc = $("#monTc");

  // make iOS/Safari allow seeking
  const primeScrub = () => { scrubVideo.play().then(() => scrubVideo.pause()).catch(() => {}); window.removeEventListener("touchstart", primeScrub); };
  window.addEventListener("touchstart", primeScrub, { passive: true });

  /* ------------------------------------------------------------------ long-form horizontal */
  const film = $("#work"), filmPin = $(".film__pin", film);
  function sizeFilm() {
    const extra = filmTrack.scrollWidth - innerWidth;
    film.style.height = innerHeight + Math.max(0, extra) + "px";
  }

  /* ------------------------------------------------------------------ marquees */
  const bands = $$("[data-marquee]").map((el) => {
    el.innerHTML += el.innerHTML; // duplicate for seamless loop
    return { el, dir: +el.dataset.marquee, x: 0 };
  });

  /* ------------------------------------------------------------------ scroll engine */
  const scrubFill = $("#scrubFill"), scrubHead = $("#scrubHead"), navTc = $("#navTc");
  const hero = $("#hero"), heroStage = $("#heroStage");
  const fan = $("#fan"), wrapSlate = $("#wrapSlate");
  let lastY = scrollY, vel = 0, stripX = 0, scrubTarget = 0, scrubT = 0, raf;

  function frameLoop() {
    const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    const dy = y - lastY; lastY = y;
    vel = lerp(vel, dy, 0.1);
    const p = max > 0 ? y / max : 0;

    // global scrubber + timecode
    scrubFill.style.transform = `scaleX(${p})`;
    scrubHead.style.transform = `translateX(${p * (innerWidth - 2)}px)`;
    navTc.textContent = tc(p * 222);
    nav.classList.toggle("is-on", y > vh * 0.6);

    // hero parallax
    if (y < vh * 1.2 && !reduce) {
      const hp = y / vh;
      heroStage.style.transform = `translateY(${hp * 120}px) scale(${1 - hp * 0.12})`;
      heroStage.style.opacity = 1 - hp * 0.9;
    }
    // hero film strip: drift + scroll velocity
    stripX -= reduce ? 0 : 0.5 + Math.abs(vel) * 0.6;
    const half = stripTrack.scrollWidth / 2;
    if (half) { if (-stripX > half) stripX += half; stripTrack.style.transform = `translate3d(${stripX}px,0,0)`; }

    // marquees: speed + direction follow scroll
    bands.forEach((b) => {
      const w = b.el.scrollWidth / 2;
      const dir = vel < -0.5 ? -b.dir : b.dir;
      b.x -= reduce ? 0 : dir * (1.1 + Math.min(14, Math.abs(vel) * 0.8));
      if (b.x < -w) b.x += w; if (b.x > 0) b.x -= w;
      b.el.style.transform = `translate3d(${b.x}px,0,0)`;
    });

    // THE EDIT
    const er = edit.getBoundingClientRect();
    const ep = clamp(-er.top / (er.height - vh));
    if (er.top < vh && er.bottom > 0) updateEdit(ep);

    // FILM horizontal
    const fr = film.getBoundingClientRect();
    const fp = clamp(-fr.top / (fr.height - vh || 1));
    const extra = Math.max(0, filmTrack.scrollWidth - innerWidth);
    filmTrack.style.transform = `translate3d(${-fp * extra}px,0,0)`;
    $("#filmIdx").textContent = pad2(1 + Math.round(fp * (LONG.length - 1)));

    // thumbnail fan spreads as it centres
    if (fan) {
      const tr = fan.getBoundingClientRect();
      const tp = clamp(1 - (tr.top + tr.height / 2 - vh / 2) / vh, 0, 1.2);
      fan.style.setProperty("--spread", (tp * (innerWidth < 700 ? 30 : 62)).toFixed(2));
    }

    // wrap slate clap
    const wr = wrapSlate.getBoundingClientRect();
    wrapSlate.classList.toggle("is-clap", wr.top < vh * 0.85);

    raf = requestAnimationFrame(frameLoop);
  }

  function updateEdit(p) {
    // smooth scrub
    scrubTarget = p;
    scrubT = lerp(scrubT, scrubTarget, 0.25);
    const d = scrubVideo.duration || 17.8;
    const t = scrubT * (d - 0.05);
    if (Math.abs(scrubVideo.currentTime - t) > 1 / 30 && scrubVideo.readyState >= 1) scrubVideo.currentTime = t;

    const lw = tlLane.clientWidth;
    tlHead.style.transform = `translateX(${scrubT * lw}px)`;
    tlTc.textContent = "00:" + pad2(Math.floor(t));
    monTc.textContent = tc(t);

    const step = Math.min(4, Math.floor(p * 5));
    steps.forEach((li, i) => { li.classList.toggle("is-on", i === step); li.classList.toggle("is-done", i < step); });
    clips.forEach((c) => c.classList.toggle("is-in", p >= +c.dataset.at));

    const graded = p >= 0.6;
    edit.style.setProperty("--grade", graded ? "contrast(1.08) saturate(1.15)" : "grayscale(.9) contrast(.72) brightness(1.1)");
    lutTag.textContent = graded ? "REC.709 · GRADED" : "LOG";
    lutTag.classList.toggle("is-graded", graded);
    lower.classList.toggle("is-on", p >= 0.42 && p < 0.92);

    const r = clamp((p - 0.9) / 0.09);
    renderBox.classList.toggle("is-on", p >= 0.9);
    renderBar.style.width = r * 100 + "%";
    renderPct.textContent = r >= 1 ? "EXPORT COMPLETE ✓" : Math.round(r * 100) + "%";

    if (p >= 0.8 && !reduce) waveBars.forEach((b, i) => { if ((i + Math.floor(performance.now() / 90)) % 7 === 0) b.style.setProperty("--h", 15 + Math.random() * 80 + "%"); });
  }

  /* ------------------------------------------------------------------ stickers: drag */
  $$("[data-drag]").forEach((s) => {
    let sx, sy, ox = 0, oy = 0;
    s.addEventListener("pointerdown", (e) => {
      s.setPointerCapture(e.pointerId); s.classList.add("is-dragging");
      sx = e.clientX - ox; sy = e.clientY - oy;
    });
    s.addEventListener("pointermove", (e) => {
      if (!s.classList.contains("is-dragging")) return;
      ox = e.clientX - sx; oy = e.clientY - sy;
      s.style.setProperty("--dx", ox + "px"); s.style.setProperty("--dy", oy + "px");
    });
    const end = () => s.classList.remove("is-dragging");
    s.addEventListener("pointerup", end); s.addEventListener("pointercancel", end);
    s.setAttribute("data-cursor", "drag");
  });

  /* ------------------------------------------------------------------ custom cursor */
  if (fine && !reduce) {
    document.body.classList.add("has-cursor");
    const cur = $(".cursor"), ring = $(".cursor__ring"), dot = $(".cursor__dot"), label = $(".cursor__label");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("pointermove", (e) => {
      mx = e.clientX; my = e.clientY;
      const t = e.target.closest("[data-cursor], a, button");
      const kind = t ? (t.dataset.cursor || "link") : "";
      cur.classList.toggle("is-play", kind === "play");
      cur.classList.toggle("is-drag", kind === "drag");
      cur.classList.toggle("is-link", kind === "link");
      label.textContent = kind === "drag" ? "DRAG" : "PLAY";
    }, { passive: true });
    (function loop() {
      rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18);
      dot.style.transform = `translate(${mx}px,${my}px)`;
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ------------------------------------------------------------------ init */
  sizeFilm();
  addEventListener("resize", sizeFilm);
  addEventListener("load", sizeFilm);
  raf = requestAnimationFrame(frameLoop);
})();
