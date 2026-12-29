(() => {
  const T = {
    nl: { listen: "Beluister", pause: "Pauzeer", pausing: "Pauzeren", playing: "Afspelen", of: "van", speed: (n) => `Afspeelsnelheid ${n} keer`, error: "Deze aflevering kan nu niet worden afgespeeld. Probeer het later opnieuw." },
    en: { listen: "Listen", pause: "Pause", pausing: "Pause", playing: "Play", of: "of", speed: (n) => `Playback speed ${n} times`, error: "This episode cannot be played right now. Please try again later." },
  }[document.documentElement.lang];
  const $ = (s, el = document) => el.querySelector(s);
  const items = [...document.querySelectorAll(".ep")];

  // Zoeken, ongeacht hoofdletters en accenten
  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/’/g, "'").toLowerCase();
  const texts = items.map((el) => norm([$("h3", el), ...el.querySelectorAll(".body > p")].map((n) => n.textContent).join(" ")));
  const input = $(".search input");
  if (input) $(".search").hidden = false;
  input?.addEventListener("input", () => {
    const words = norm(input.value).split(/\s+/).filter(Boolean);
    let hits = 0;
    items.forEach((el, i) => { el.hidden = !words.every((w) => texts[i].includes(w)); hits += !el.hidden; });
    $(".none").hidden = hits > 0;
  });

  // Speler: audio wordt pas opgehaald als de bezoeker op Beluister klikt
  const player = $(".player"), audio = $("audio"), seek = $(".seek"), speed = $(".speed"), title = $(".nowtitle");
  const positions = new Map();
  let current = null, dragging = false, failed = false;
  const clock = (s) => {
    s = Math.max(0, Math.floor(s || 0));
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, r = String(s % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
  };
  const total = () => (Number.isFinite(audio.duration) && audio.duration) || Number(current?.dataset.seconds) || 0;
  const name = (btn) => btn.dataset.title;

  function sync() {
    const on = !audio.paused;
    for (const el of document.querySelectorAll(".play")) {
      const active = on && el === current;
      el.classList.toggle("on", active);
      $(".label", el).textContent = active ? T.pause : T.listen;
      el.setAttribute("aria-label", `${active ? T.pause : T.listen}: ${name(el)}`);
    }
    $(".toggle").classList.toggle("on", on);
    $(".toggle").setAttribute("aria-label", on ? T.pausing : T.playing);
  }
  function time() {
    if (dragging) return;
    seek.max = Math.max(1, Math.floor(total()));
    seek.value = audio.currentTime;
    seek.setAttribute("aria-valuetext", `${clock(audio.currentTime)} ${T.of} ${clock(total())}`);
    $(".cur").textContent = clock(audio.currentTime);
    $(".dur").textContent = clock(total());
  }
  function start() {
    if (failed) { failed = false; title.textContent = name(current); audio.load(); }
    audio.play().catch((e) => { if (e.name !== "AbortError") sync(); });
  }
  function toggle(btn) {
    if (btn === current) return audio.paused ? start() : audio.pause();
    if (current) positions.set(current, audio.ended ? 0 : audio.currentTime);
    current = btn; failed = false;
    const rate = audio.playbackRate, at = positions.get(btn) || 0;
    audio.src = btn.href;
    audio.defaultPlaybackRate = audio.playbackRate = rate;
    if (at) audio.addEventListener("loadedmetadata", () => { if (current === btn) audio.currentTime = at; }, { once: true });
    title.textContent = name(btn);
    player.hidden = false;
    document.body.classList.add("playing");
    if ("mediaSession" in navigator) {
      const art = btn.dataset.art;
      navigator.mediaSession.metadata = new MediaMetadata({ title: name(btn), artist: "T-Systems", album: "Transformers", artwork: art ? [{ src: new URL(art, location).href }] : [] });
    }
    time(); start();
  }
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".play");
    if (!btn || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); toggle(btn);
  });
  $(".toggle").addEventListener("click", () => current && toggle(current));
  for (const b of document.querySelectorAll("[data-skip]"))
    b.addEventListener("click", () => { audio.currentTime = Math.min(total(), Math.max(0, audio.currentTime + Number(b.dataset.skip))); });
  speed.addEventListener("click", () => {
    const steps = [1, 1.25, 1.5, 2];
    audio.playbackRate = steps[(steps.indexOf(audio.playbackRate) + 1) % steps.length];
    const label = audio.playbackRate.toLocaleString(document.documentElement.lang);
    speed.textContent = `${label}×`;
    speed.setAttribute("aria-label", T.speed(label));
  });
  seek.addEventListener("input", () => { dragging = true; $(".cur").textContent = clock(seek.value); });
  seek.addEventListener("change", () => { dragging = false; audio.currentTime = Number(seek.value); });
  for (const ev of ["play", "pause", "ended"]) audio.addEventListener(ev, sync);
  for (const ev of ["timeupdate", "loadedmetadata", "seeked"]) audio.addEventListener(ev, time);
  audio.addEventListener("error", () => { failed = true; title.textContent = T.error; sync(); });
})();
