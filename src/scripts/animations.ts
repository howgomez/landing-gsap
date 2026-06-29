import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

let ctx: gsap.Context | null = null;

export function initAnimations() {
  if (ctx) {
    ctx.revert();
  }

  ctx = gsap.context(() => {
    // ---- CURSOR ----
    const cursor = document.getElementById('cursor');
    const ring = document.getElementById('cursor-ring');
    let mx = 0, my = 0;
    
    const onMouseMove = (e: MouseEvent) => {
      mx = e.clientX; my = e.clientY;
      gsap.to(cursor, { x: mx, y: my, duration: 0.08, ease: 'none' });
      gsap.to(ring, { x: mx, y: my, duration: 0.25, ease: 'power2.out' });
    };
    
    document.addEventListener('mousemove', onMouseMove);

    document.querySelectorAll('a, button, .member-card, .track, .gallery-card').forEach(el => {
      el.addEventListener('mouseenter', () => {
        gsap.to(cursor, { scale: 3, duration: 0.3 });
        gsap.to(ring, { scale: 0.4, opacity: 0, duration: 0.3 });
      });
      el.addEventListener('mouseleave', () => {
        gsap.to(cursor, { scale: 1, duration: 0.3 });
        gsap.to(ring, { scale: 1, opacity: 0.6, duration: 0.3 });
      });
    });

    // ---- HERO ENTRANCE ----
    const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if(document.getElementById('hero-eyebrow')) {
      heroTL
        .from('#hero-eyebrow', { y: 20, opacity: 0, duration: 0.8 })
        .from('#word-eclipse', { y: '110%', duration: 1, ease: 'expo.out' }, '-=0.4')
        .from('#word-rise', { y: '110%', duration: 1, ease: 'expo.out' }, '-=0.7')
        .from('#hero-sub', { opacity: 0, y: 10, duration: 0.6 }, '-=0.3')
        .from('#hero-badge', { opacity: 0, y: 15, duration: 0.6 }, '-=0.3')
        .from('#hero-scroll', { opacity: 0, duration: 0.8 }, '-=0.1');
    }

    // ---- ORB PARALLAX ----
    gsap.to('.orb-1', {
      y: -120, x: 40,
      scrollTrigger: { scrub: 1.5 }
    });
    gsap.to('.orb-2', {
      y: -80,
      scrollTrigger: { scrub: 2 }
    });
    gsap.to('.orb-3', {
      y: -200, x: -60,
      scrollTrigger: { scrub: 1 }
    });
    
    // Ambient orb 3 follow
    const orbFollow = (e: MouseEvent) => {
      gsap.to('.orb-3', {
        x: (e.clientX / window.innerWidth - 0.5) * 80,
        y: (e.clientY / window.innerHeight - 0.5) * 60,
        duration: 2, ease: 'power2.out'
      });
    };
    document.addEventListener('mousemove', orbFollow);

    // ---- NAV HIDE ON SCROLL ----
    let lastY = 0;
    ScrollTrigger.create({
      onUpdate: self => {
        const y = window.scrollY;
        if (y > lastY + 5) gsap.to('nav', { y: -80, duration: 0.4, ease: 'power2.in' });
        else if (y < lastY - 5) gsap.to('nav', { y: 0, duration: 0.4, ease: 'power2.out' });
        lastY = y;
      }
    });

    // ---- SECTION REVEALS ----
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(el => {
      gsap.from(el, {
        y: 40, opacity: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    // ---- MEMBERS STAGGER ----
    if (document.getElementById('members-grid')) {
      gsap.from('[data-member]', {
        y: 60, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: '#members-grid', start: 'top 80%' }
      });
      
      // MEMBER CARD HOVER TILT
      document.querySelectorAll('.member-card').forEach(card => {
        const c = card as HTMLElement;
        c.addEventListener('mousemove', e => {
          const r = c.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const rx = ((e.clientY - cy) / r.height) * 8;
          const ry = ((e.clientX - cx) / r.width) * -8;
          gsap.to(c, { rotateX: rx, rotateY: ry, duration: 0.4, ease: 'power2.out', transformPerspective: 600 });
        });
        c.addEventListener('mouseleave', () => {
          gsap.to(c, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'elastic.out(1,0.5)' });
        });
      });
    }

    // ---- ALBUM SIDES ----
    if (document.getElementById('album')) {
      gsap.from('[data-reveal-left]', {
        x: -60, opacity: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: '#album', start: 'top 75%' }
      });
      gsap.from('[data-reveal-right]', {
        x: 60, opacity: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: '#album', start: 'top 75%' }
      });

      gsap.to('.album-cover', {
        rotateY: 12,
        scrollTrigger: { trigger: '#album', scrub: 1.5, start: 'top bottom', end: 'bottom top' }
      });

      gsap.from('.track', {
        x: -30, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out',
        scrollTrigger: { trigger: '.tracklist', start: 'top 80%' }
      });
    }

    // ---- TICKER / GALLERY MARQUEE ----
    const initMarquee = (id: string, duration: number) => {
      const track = document.getElementById(id);
      if (track) {
        const trackWidth = track.scrollWidth / 2;
        gsap.to(track, {
          x: -trackWidth,
          duration: duration,
          ease: 'none',
          repeat: -1
        });
      }
    };
    initMarquee('ticker', 28);
    initMarquee('gallery-marquee', 32);

    // ---- COUNTDOWN ENTRANCE ----
    if (document.getElementById('countdown')) {
      gsap.from('.countdown-num, .countdown-sep', {
        y: 40, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '#countdown', start: 'top 75%' }
      });
      gsap.from('.countdown-label', {
        opacity: 0, stagger: 0.08, duration: 0.6, delay: 0.4,
        scrollTrigger: { trigger: '#countdown', start: 'top 75%' }
      });
      gsap.from('.cta-btn', {
        opacity: 0, y: 20, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: '.cta-btn', start: 'top 90%' }
      });
      gsap.to('.countdown-bg-text', {
        y: -80,
        scrollTrigger: { trigger: '#countdown', scrub: 1.5, start: 'top bottom', end: 'bottom top' }
      });
    }

    // ---- FOOTER REVEAL ----
    if(document.querySelector('footer')) {
      gsap.from('footer > *', {
        y: 30, opacity: 0, stagger: 0.15, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: 'footer', start: 'top 90%' }
      });
    }

    // ---- CINEMATIC 1: LENS WIPE ----
    if (document.getElementById('lens-wipe')) {
      const lensChars = document.querySelectorAll('.lens-char');
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#lens-wipe',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          pin: false,
        }
      });

      tl.fromTo('#lens-bar-top',
        { height: 0 }, { height: '18vh', duration: 0.12, ease: 'none' }, 0)
      .fromTo('#lens-bar-bottom',
        { height: 0 }, { height: '18vh', duration: 0.12, ease: 'none' }, 0)
      .fromTo('#lens-scanline',
        { opacity: 0, x: '-100vw' },
        { opacity: 1, x: '100vw', duration: 0.1, ease: 'none' }, 0.1)
      .to('#lens-scanline', { opacity: 0, duration: 0.02 }, 0.2)
      .fromTo('#lens-iris',
        { width: '200vmax', height: '200vmax' },
        { width: 0, height: 0, duration: 0.25, ease: 'power2.inOut' }, 0.2)
      .to('#lens-kicker', { opacity: 1, duration: 0.1 }, 0.36)
      .to(lensChars, {
        opacity: 1, y: 0, rotate: 0, duration: 0.18, stagger: 0.025, ease: 'expo.out'
      }, 0.4)
      .to('#lens-subtitle', { opacity: 1, y: 0, duration: 0.15 }, 0.62)
      .to('#lens-bar-top',    { height: '50vh', duration: 0.2, ease: 'power2.in' }, 0.82)
      .to('#lens-bar-bottom', { height: '50vh', duration: 0.2, ease: 'power2.in' }, 0.82);
    }

    // ---- CINEMATIC 2: STORY PANELS ----
    if (document.getElementById('story-track')) {
      const track = document.getElementById('story-track')!;
      const pips  = document.querySelectorAll('.story-pip');
      const panels = document.querySelectorAll('.story-panel');
      const numPanels = panels.length;

      gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth),
        ease: 'none',
        scrollTrigger: {
          trigger: '#story',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
          onUpdate: self => {
            const idx = Math.round(self.progress * (numPanels - 1));
            pips.forEach((p, i) => p.classList.toggle('active', i === idx));
          }
        }
      });

      panels.forEach((panel, i) => {
        const content = panel.querySelector('.story-panel-content');
        const num     = panel.querySelector('.story-panel-num');
        if (!content) return;

        ScrollTrigger.create({
          trigger: '#story',
          start: `${i * 25}% top`,
          end: `${i * 25 + 20}% top`,
          scrub: 0.6,
          onEnter: () => {
            gsap.to(content, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
            gsap.to(num, { opacity: 1, duration: 0.4 });
          },
          onLeaveBack: () => {
            if (i > 0) {
              gsap.to(content, { opacity: 0, y: 20, duration: 0.3 });
              gsap.to(num, { opacity: 0.04, duration: 0.3 });
            }
          }
        });
        if (i > 0) {
          gsap.set(content, { opacity: 0, y: 20 });
          gsap.set(num, { opacity: 0 });
        }
      });
    }

    // ---- CINEMATIC 3: CLOSE-UP ROWS ----
    if (document.getElementById('closeup')) {
      gsap.to('#row-a', {
        x: -120, ease: 'none',
        scrollTrigger: { trigger: '#closeup', start: 'top bottom', end: 'bottom top', scrub: 1.2 }
      });
      gsap.to('#row-b', {
        x: 120, ease: 'none',
        scrollTrigger: { trigger: '#closeup', start: 'top bottom', end: 'bottom top', scrub: 1.2 }
      });
      gsap.utils.toArray<HTMLElement>('.closeup-item').forEach((item, i) => {
        gsap.from(item, {
          scale: 0.85, opacity: 0, duration: 0.7, ease: 'power2.out', delay: i * 0.04,
          scrollTrigger: { trigger: '#closeup', start: 'top 80%' }
        });
      });
    }

    // ---- CINEMATIC 4: WORLD SHIFT ----
    if (document.getElementById('world-shift')) {
      const phases = [
        { bg: 'rgba(10,10,15,1)',      label: 'Phase I · 시작',       quote: '#phase-1' },
        { bg: 'rgba(22,10,50,1)',      label: 'Phase II · 일식',      quote: '#phase-2' },
        { bg: 'rgba(45,10,30,1)',      label: 'Phase III · 코로나',   quote: '#phase-3' },
        { bg: 'rgba(10,20,45,1)',      label: 'Phase IV · 빛',        quote: '#phase-4' },
      ];
      const worldBg    = document.getElementById('world-bg')!;
      const phaseLabel = document.getElementById('world-phase-label')!;
      const totalPhases = phases.length;

      gsap.to(['#wc1','#wc2','#wc3','#wc4'], {
        scale: 1.6, opacity: 0.06, stagger: 0.04, ease: 'none',
        scrollTrigger: { trigger: '#world-shift', start: 'top top', end: 'bottom bottom', scrub: 1.5 }
      });

      gsap.to('#world-big-text', {
        y: -200, ease: 'none',
        scrollTrigger: { trigger: '#world-shift', start: 'top top', end: 'bottom bottom', scrub: 2 }
      });

      gsap.timeline({
        scrollTrigger: {
          trigger: '#world-shift',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
          onUpdate: self => {
            const rawIdx = self.progress * (totalPhases - 1);
            const idx    = Math.floor(rawIdx);
            const nextIdx = Math.min(idx + 1, totalPhases - 1);
            const frac   = rawIdx - idx;

            const curr = phases[idx], next = phases[nextIdx];
            const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

            const pc = curr.bg.match(/[\d.]+/g)!.map(Number);
            const pn = next.bg.match(/[\d.]+/g)!.map(Number);
            const r = Math.round(lerp(pc[0], pn[0], frac));
            const g = Math.round(lerp(pc[1], pn[1], frac));
            const b = Math.round(lerp(pc[2], pn[2], frac));
            worldBg.style.background = `rgb(${r},${g},${b})`;

            phaseLabel.textContent = phases[idx].label;

            phases.forEach((p, i) => {
              const el = document.querySelector(p.quote) as HTMLElement;
              if (!el) return;
              const show = i === idx;
              const targetOpacity = show ? (1 - frac * 2.5) : 0;
              el.style.opacity = String(Math.max(0, targetOpacity));
              el.style.pointerEvents = show ? 'auto' : 'none';
            });

            const nextEl = document.querySelector(phases[nextIdx].quote) as HTMLElement;
            if (nextEl && nextIdx !== idx) {
              nextEl.style.opacity = String(frac < 0.3 ? 0 : Math.min(1, (frac - 0.3) * 2.5));
            }
          }
        }
      });

      phases.forEach(p => {
        const el = document.querySelector(p.quote) as HTMLElement;
        if (el) el.style.opacity = "0";
      });
      const firstEl = document.querySelector(phases[0].quote) as HTMLElement;
      if (firstEl) firstEl.style.opacity = "1";
    }

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mousemove', orbFollow);
    };
  });
}

document.addEventListener("astro:before-swap", () => {
  if (ctx) ctx.revert();
});
