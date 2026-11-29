// Opt-in desktop scenes. Existing native scrolling and reveal effects are the fallback.
const desktop = matchMedia("(min-width: 1000px) and (min-height: 640px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
const load = (src) => new Promise((resolve, reject) => {
  const script = document.createElement("script");
  script.src = src; script.async = true; script.crossOrigin = "anonymous";
  script.onload = resolve; script.onerror = reject;
  document.head.append(script);
});
async function start() {
  if (!desktop.matches) return;
  try {
    await load("https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js");
    await load("https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/ScrollTrigger.min.js");
    const { gsap, ScrollTrigger } = window;
    if (!gsap || !ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    let Lenis;
    try { await load("https://cdn.jsdelivr.net/npm/lenis@1.3.28/dist/lenis.min.js"); Lenis = window.Lenis; } catch {}
    media.add(desktop.media, () => {
      const root = document.documentElement;
      const section = document.querySelector("#keahlian");
      const track = section?.querySelector(".skills");
      const lenis = Lenis ? new Lenis({ autoRaf:false, anchors:{ offset:-80 }, smoothWheel:true }) : null;
      const tick = t => lenis?.raf(t * 1000);
      if (lenis) { lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0); }
      gsap.to(".hero-copy", { y: -34, ease:"none", scrollTrigger:{ trigger:".hero", start:"top top", end:"bottom top", scrub:0.7 } });
      gsap.fromTo(".stats", { opacity:0.7 }, { opacity:1, ease:"none", scrollTrigger:{ trigger:".stats", start:"top 95%", end:"top 60%", scrub:true } });
      if (section && track) {
        const viewport = document.createElement("div");
        viewport.className = "skills-motion";
        track.before(viewport); viewport.append(track);
        root.classList.add("motion-enhanced");
        const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
        if (distance() > 0) gsap.to(track, { x: () => -distance(), ease:"none", scrollTrigger:{ trigger:section, start:"top 100px", end:()=>"+="+Math.max(1,distance()), pin:true, scrub:0.65, invalidateOnRefresh:true } });
        const resize = new ResizeObserver(()=>ScrollTrigger.refresh());
        resize.observe(track);
        document.fonts?.ready.then(()=>ScrollTrigger.refresh());
        return () => { resize.disconnect(); root.classList.remove("motion-enhanced"); viewport.before(track); viewport.remove(); if (lenis) { gsap.ticker.remove(tick); lenis.destroy(); gsap.ticker.lagSmoothing(500,33); } };
      }
      return () => { if (lenis) { gsap.ticker.remove(tick); lenis.destroy(); gsap.ticker.lagSmoothing(500,33); } };
    });
    try {
      const { animate } = await import("https://cdn.jsdelivr.net/npm/motion@14.11.1/mini/+esm");
      document.querySelectorAll(".card-h").forEach(button => button.addEventListener("click", () => {
        if (!desktop.matches || button.getAttribute("aria-expanded") !== "true") return;
        const details = button.closest(".card")?.querySelectorAll(".more li");
        details?.forEach((item,index) => animate(item,{opacity:[0.35,1]},{duration:0.25,delay:Math.min(index,5)*0.04}));
      }));
    } catch {}
  } catch { /* no motion dependencies required for core navigation */ }
}
void start();
