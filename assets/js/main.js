/* ==========================================================================
   DHAVAL PRAJAPATI — CREATIVE PORTFOLIO MOTION & INTERACTION ENGINE
   Dependencies: GSAP 3, ScrollTrigger, Lenis, Three.js (all optional/graceful)
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';
  const hasThree = typeof window.THREE !== 'undefined';

  if (hasGSAP && hasScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  if (isFinePointer && !prefersReducedMotion) {
    document.body.classList.add('has-fine-pointer');
  }

  // Update footer year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ========================================================================
     1. UTILITY: CHARACTER SPLIT FOR HERO HEADLINE
     ======================================================================== */
  function splitTextIntoChars(element) {
    if (!element || element.dataset.splitDone === 'true') return [];
    const rawText = element.textContent.trim().replace(/\s+/g, ' ');
    element.setAttribute('aria-label', rawText);
    element.textContent = '';
    const chars = [];

    const words = rawText.split(' ');
    words.forEach((word, wordIdx) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'split-word';
      wordSpan.setAttribute('aria-hidden', 'true');

      for (const ch of word) {
        const charSpan = document.createElement('span');
        charSpan.className = 'split-char';
        charSpan.textContent = ch;
        wordSpan.appendChild(charSpan);
        chars.push(charSpan);
      }

      element.appendChild(wordSpan);
      if (wordIdx < words.length - 1) {
        element.appendChild(document.createTextNode(' '));
      }
    });

    element.dataset.splitDone = 'true';
    return chars;
  }

  /* ========================================================================
     2. CINEMATIC PRELOADER & HERO ENTRANCE
     ======================================================================== */
  const preloader = document.getElementById('preloader');
  const percentEl = document.getElementById('preloader-percent');
  const barEl = document.getElementById('preloader-bar');
  const heroHeadline = document.querySelector('.hero-headline');
  const heroChars = splitTextIntoChars(heroHeadline);

  // Set initial hidden animation state before preloader reveals the hero
  if (hasGSAP && !prefersReducedMotion) {
    if (heroChars.length) {
      window.gsap.set(heroChars, { yPercent: 110, opacity: 0, rotateX: -35 });
    }
    window.gsap.set('.hero-animate', { y: 28, opacity: 0 });
  }

  let heroPlayed = false;
  function playHeroEntrance() {
    if (heroPlayed) return;
    heroPlayed = true;

    if (prefersReducedMotion || !hasGSAP) {
      return;
    }

    const tl = window.gsap.timeline({ defaults: { ease: 'power4.out' } });

    if (heroChars.length) {
      tl.to(heroChars, {
        yPercent: 0,
        opacity: 1,
        rotateX: 0,
        duration: 0.85,
        stagger: 0.014,
        clearProps: 'transform'
      });
    }

    tl.to(
      '.hero-animate',
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
        stagger: 0.08,
        clearProps: 'transform'
      },
      '-=0.52'
    );
  }

  let preloaderDone = false;
  function finishPreloader() {
    if (preloaderDone) return;
    preloaderDone = true;

    if (!preloader) {
      document.body.classList.remove('is-loading');
      playHeroEntrance();
      return;
    }

    document.body.classList.remove('is-loading');

    if (hasGSAP && !prefersReducedMotion) {
      window.gsap.delayedCall(0.26, playHeroEntrance);
      window.gsap.to(preloader, {
        yPercent: -100,
        duration: 0.72,
        ease: 'expo.inOut',
        onComplete: () => {
          preloader.classList.add('is-hidden');
          playHeroEntrance();
        }
      });
    } else {
      preloader.classList.add('is-hidden');
      playHeroEntrance();
    }
  }

  function runPreloader() {
    if (!preloader || prefersReducedMotion) {
      finishPreloader();
      return;
    }

    // Prepare SVG line draw paths
    const drawPaths = preloader.querySelectorAll('.draw-path, .draw-frame');
    drawPaths.forEach((path) => {
      if (typeof path.getTotalLength === 'function') {
        const len = path.getTotalLength();
        path.style.strokeDasharray = `${len}`;
        path.style.strokeDashoffset = `${len}`;
      }
    });

    if (hasGSAP) {
      const counter = { val: 0 };
      const tl = window.gsap.timeline({
        onComplete: finishPreloader
      });

      tl.to(drawPaths, {
        strokeDashoffset: 0,
        duration: 1.05,
        ease: 'power2.inOut',
        stagger: 0.12
      })
        .from(
          '.preloader-letter',
          {
            y: 34,
            opacity: 0,
            duration: 0.55,
            stagger: 0.05,
            ease: 'power3.out'
          },
          0.15
        )
        .to(
          counter,
          {
            val: 100,
            duration: 1.3,
            ease: 'power2.out',
            onUpdate: () => {
              const rounded = Math.round(counter.val);
              if (percentEl) percentEl.textContent = String(rounded).padStart(2, '0');
              if (barEl) barEl.style.width = `${rounded}%`;
            }
          },
          0.08
        );
    } else {
      // Fallback counter without GSAP
      let current = 0;
      const timer = setInterval(() => {
        current += 10;
        if (percentEl) percentEl.textContent = String(Math.min(current, 100)).padStart(2, '0');
        if (barEl) barEl.style.width = `${Math.min(current, 100)}%`;
        if (current >= 100) {
          clearInterval(timer);
          finishPreloader();
        }
      }, 60);
    }

    // Safety fail-safe so preloader never blocks rendering
    setTimeout(() => {
      if (document.body.classList.contains('is-loading')) {
        finishPreloader();
      }
    }, 3200);
  }

  runPreloader();

  /* ========================================================================
     3. LENIS SMOOTH SCROLL + NAVIGATION + TRANSITION VEIL
     ======================================================================== */
  let lenis = null;

  if (hasLenis && !prefersReducedMotion) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5
    });

    if (hasScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
    }

    if (hasGSAP) {
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  const header = document.getElementById('site-header');
  const scrollProgressBar = document.getElementById('scroll-progress-bar');

  function updateHeaderScrollState() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 36);
    }
    if (scrollProgressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      scrollProgressBar.style.width = `${pct}%`;
    }
  }
  window.addEventListener('scroll', updateHeaderScrollState, { passive: true });
  updateHeaderScrollState();

  // Mobile Menu Controls
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const mobileMenuClose = document.getElementById('mobile-menu-close');

  function setMobileMenu(open) {
    if (!mobileMenu) return;
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    if (mobileMenuToggle) mobileMenuToggle.setAttribute('aria-expanded', String(open));
    if (lenis) {
      open ? lenis.stop() : lenis.start();
    }
    if (open && hasGSAP && !prefersReducedMotion) {
      window.gsap.fromTo(
        '.mobile-nav-item',
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: 'power3.out' }
      );
    }
  }

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => setMobileMenu(true));
  }
  if (mobileMenuClose) {
    mobileMenuClose.addEventListener('click', () => setMobileMenu(false));
  }

  // Smooth scroll with section transition veil & ScrollTrigger pin-spacer awareness
  const veilBands = document.querySelectorAll('.veil-band');

  function getSectionScrollTarget(el) {
    if (!el) return 0;
    const anchorEl =
      el.parentElement && el.parentElement.classList.contains('pin-spacer')
        ? el.parentElement
        : el;
    const top = anchorEl.getBoundingClientRect().top + window.scrollY;
    return Math.max(0, Math.round(top));
  }

  function navigateToSection(targetSelector) {
    const targetEl = document.querySelector(targetSelector);
    if (!targetEl) return;

    const targetY = targetSelector === '#home' ? 0 : getSectionScrollTarget(targetEl);

    if (lenis) {
      lenis.start();
      lenis.scrollTo(targetY, {
        duration: 1.0,
        lock: false
      });
    } else {
      window.scrollTo({
        top: targetY,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    }

    if (hasGSAP && !prefersReducedMotion && veilBands.length) {
      window.gsap.killTweensOf(veilBands);
      window.gsap
        .timeline()
        .fromTo(
          veilBands,
          { scaleY: 0, transformOrigin: 'bottom' },
          { scaleY: 0.35, duration: 0.22, stagger: 0.04, ease: 'power2.out' }
        )
        .to(veilBands, {
          scaleY: 0,
          transformOrigin: 'top',
          duration: 0.3,
          stagger: 0.04,
          ease: 'power2.inOut'
        });
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      setMobileMenu(false);
      navigateToSection(href);
    });
  });

  // Active Section Detection
  const navLinks = document.querySelectorAll('.nav-links .nav-link');
  const sections = document.querySelectorAll('main section[id]');

  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('data-section') === id);
            });
          }
        });
      },
      { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 }
    );

    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ========================================================================
     4. INTERACTIVE HERO CODE SNIPPETS
     ======================================================================== */
  const CODE_SNIPPETS = {
    automation: `<span class="code-token-cm">// Playwright Automated Verification</span>
<span class="code-token-kw">const</span> page = <span class="code-token-kw">await</span> browser.<span class="code-token-fn">newPage</span>();
<span class="code-token-kw">await</span> page.<span class="code-token-fn">goto</span>(portalUrl, { waitUntil: <span class="code-token-str">'networkidle'</span> });
<span class="code-token-kw">await</span> page.<span class="code-token-fn">click</span>(<span class="code-token-str">'[data-submit-final]'</span>);

<span class="code-token-kw">const</span> [pdf] = <span class="code-token-kw">await</span> Promise.<span class="code-token-fn">all</span>([
  page.<span class="code-token-fn">waitForEvent</span>(<span class="code-token-str">'download'</span>),
  page.<span class="code-token-fn">click</span>(<span class="code-token-str">'#download-confirmation-pdf'</span>)
]);
<span class="code-token-kw">await</span> page.<span class="code-token-fn">screenshot</span>({ path: <span class="code-token-str">'verified.png'</span> });`,

    headless: `<span class="code-token-cm">// Headless WordPress + React Query</span>
<span class="code-token-kw">export async function</span> <span class="code-token-fn">fetchHeadlessPost</span>(slug) {
  <span class="code-token-kw">const</span> res = <span class="code-token-kw">await</span> <span class="code-token-fn">fetch</span>(\`\${WP_API}/posts?slug=\${slug}&amp;_embed\`);
  <span class="code-token-kw">const</span> [post] = <span class="code-token-kw">await</span> res.<span class="code-token-fn">json</span>();
  <span class="code-token-kw">return</span> { title: post.title.rendered, acf: post.acf };
}`,

    desktop: `<span class="code-token-cm">// PHP + Chromium Desktop App Bridge</span>
<span class="code-token-kw">class</span> <span class="code-token-fn">DesktopAppKernel</span> {
  <span class="code-token-kw">public function</span> <span class="code-token-fn">bootWindow</span>(): array {
    $db = <span class="code-token-kw">new</span> <span class="code-token-fn">LocalStorage</span>(__DIR__ . <span class="code-token-str">'/app.db'</span>);
    <span class="code-token-kw">return</span> [
      <span class="code-token-str">'shell'</span>   =&gt; <span class="code-token-str">'Chromium-Embedded'</span>,
      <span class="code-token-str">'runtime'</span> =&gt; PHP_VERSION,
      <span class="code-token-str">'offline'</span> =&gt; <span class="code-token-kw">true</span>
    ];
  }
}`,

    cms: `<span class="code-token-cm">// Multi-Region HubDB &amp; Dashboard Sync</span>
<span class="code-token-kw">function</span> <span class="code-token-fn">syncRegionEntries</span>(string $region): array {
  $rows = $hubdb-&gt;<span class="code-token-fn">fetchPublishedRows</span>([
    <span class="code-token-str">'region'</span> =&gt; $region,
    <span class="code-token-str">'status'</span> =&gt; <span class="code-token-str">'approved'</span>
  ]);

  <span class="code-token-kw">return</span> <span class="code-token-fn">buildVotingPayload</span>($rows, $permissions);
}`
  };

  const codeOutput = document.getElementById('hero-code-output');
  const codeTabs = document.querySelectorAll('.code-tab');

  function renderCodeSnippet(key) {
    if (!codeOutput || !CODE_SNIPPETS[key]) return;
    codeOutput.innerHTML = CODE_SNIPPETS[key];
    if (hasGSAP && !prefersReducedMotion) {
      window.gsap.fromTo(codeOutput, { opacity: 0.25, y: 6 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
    }
  }

  codeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      codeTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      renderCodeSnippet(tab.getAttribute('data-snippet'));
    });
  });

  renderCodeSnippet('automation');

  /* ========================================================================
     5. THREE.JS LIGHTWEIGHT ABSTRACT HERO OBJECT
     ======================================================================== */
  function initHeroThreeJS() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas || !hasThree || prefersReducedMotion || window.innerWidth < 768) {
      return;
    }

    let renderer;
    try {
      renderer = new window.THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const scene = new window.THREE.Scene();
    const camera = new window.THREE.PerspectiveCamera(45, canvas.clientWidth / (canvas.clientHeight || 1), 0.1, 100);
    camera.position.z = 7.5;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

    // Abstract Wireframe Polyhedron + Inner Core
    const group = new window.THREE.Group();
    group.position.set(2.1, 0.2, 0);
    scene.add(group);

    const outerGeo = new window.THREE.IcosahedronGeometry(1.75, 1);
    const outerMat = new window.THREE.MeshBasicMaterial({
      color: 0x7c3aed,
      wireframe: true,
      transparent: true,
      opacity: 0.24
    });
    const outerMesh = new window.THREE.Mesh(outerGeo, outerMat);
    group.add(outerMesh);

    const innerGeo = new window.THREE.OctahedronGeometry(1.05, 0);
    const innerMat = new window.THREE.MeshBasicMaterial({
      color: 0x0891b2,
      wireframe: true,
      transparent: true,
      opacity: 0.36
    });
    const innerMesh = new window.THREE.Mesh(innerGeo, innerMat);
    group.add(innerMesh);

    const ringGeo = new window.THREE.TorusGeometry(2.35, 0.025, 12, 72);
    const ringMat = new window.THREE.MeshBasicMaterial({
      color: 0x9333ea,
      transparent: true,
      opacity: 0.28
    });
    const ringMesh = new window.THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.36;
    group.add(ringMesh);

    // Subtle Floating Particle Field
    const particleCount = 110;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const particleGeo = new window.THREE.BufferGeometry();
    particleGeo.setAttribute('position', new window.THREE.BufferAttribute(positions, 3));
    const particleMat = new window.THREE.PointsMaterial({
      color: 0x0891b2,
      size: 0.055,
      transparent: true,
      opacity: 0.52
    });
    const particles = new window.THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    let mouseX = 0;
    let mouseY = 0;
    let isHeroVisible = true;

    window.addEventListener(
      'mousemove',
      (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 0.6;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 0.6;
      },
      { passive: true }
    );

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      heroObserver.observe(document.getElementById('home'));
    }

    function handleResize() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight || 1;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }
    window.addEventListener('resize', handleResize);

    function animate() {
      requestAnimationFrame(animate);
      if (!isHeroVisible) return;

      outerMesh.rotation.y += 0.0025;
      outerMesh.rotation.x += 0.0012;
      innerMesh.rotation.y -= 0.004;
      innerMesh.rotation.z += 0.002;
      ringMesh.rotation.z += 0.0022;
      particles.rotation.y += 0.0007;

      const t = performance.now() * 0.001;
      group.position.y = 0.2 + Math.sin(t * 1.1) * 0.14;
      group.rotation.y += (mouseX - group.rotation.y) * 0.04;
      group.rotation.x += (-mouseY - group.rotation.x) * 0.04;

      renderer.render(scene, camera);
    }
    animate();
  }

  initHeroThreeJS();

  /* ========================================================================
     6. DESKTOP CUSTOM CURSOR, SPOTLIGHT & MAGNETIC INTERACTIONS
     ======================================================================== */
  if (isFinePointer && !prefersReducedMotion) {
    const cursor = document.querySelector('.custom-cursor');
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    const label = document.querySelector('.cursor-label');

    let cx = window.innerWidth / 2;
    let cy = window.innerHeight / 2;
    let rx = cx;
    let ry = cy;

    window.addEventListener(
      'mousemove',
      (e) => {
        cx = e.clientX;
        cy = e.clientY;
        document.documentElement.style.setProperty('--mouse-x', `${cx}px`);
        document.documentElement.style.setProperty('--mouse-y', `${cy}px`);

        if (dot) {
          dot.style.left = `${cx}px`;
          dot.style.top = `${cy}px`;
        }
      },
      { passive: true }
    );

    function renderCursor() {
      rx += (cx - rx) * 0.16;
      ry += (cy - ry) * 0.16;
      if (ring) {
        ring.style.left = `${rx}px`;
        ring.style.top = `${ry}px`;
      }
      if (label) {
        label.style.left = `${rx}px`;
        label.style.top = `${ry}px`;
      }
      requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);

    document.querySelectorAll('a, button, [data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        if (!cursor) return;
        cursor.classList.add('is-hover');
        const text = el.getAttribute('data-cursor');
        if (text && label) {
          label.textContent = text;
          cursor.classList.add('has-label');
        }
      });

      el.addEventListener('mouseleave', () => {
        if (!cursor) return;
        cursor.classList.remove('is-hover', 'has-label');
        if (label) label.textContent = '';
      });
    });

    // Magnetic Pull Effect
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate3d(${relX * 0.22}px, ${relY * 0.22}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });

    // 3D Tilt & Glowing Border Tracking on Skill/Project Cards
    document.querySelectorAll('.glow-card, [data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--card-x', `${x}px`);
        card.style.setProperty('--card-y', `${y}px`);

        const tiltMode = card.getAttribute('data-tilt');
        if (tiltMode) {
          const strength = tiltMode === 'card' ? 8 : 3.5;
          const rotateY = ((x / rect.width) - 0.5) * strength;
          const rotateX = -((y / rect.height) - 0.5) * strength;
          card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        }
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ========================================================================
     7. ABOUT SECTION: INTERACTIVE APPROACH SWITCHER & COUNTERS
     ======================================================================== */
  const APPROACH_DATA = {
    architecture: {
      title: 'Clean, Modular Systems',
      desc: 'Designing decoupled templates, structured database schemas, and reusable API endpoints so multi-region sites and custom web apps scale without technical debt.'
    },
    integration: {
      title: 'Seamless API & Webhook Bridges',
      desc: 'Connecting payment gateways, HubSpot CRM objects, HubDB tables, and custom PHP services with idempotent webhooks and deterministic state synchronization.'
    },
    verification: {
      title: 'Automated Production Assurance',
      desc: 'Eliminating silent workflow failures using scheduled Node.js and Playwright verification pipelines that validate forms, PDFs, and visual renders end-to-end.'
    }
  };

  const approachBtns = document.querySelectorAll('.approach-btn');
  const approachPanel = document.getElementById('approach-panel');

  approachBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-approach');
      const data = APPROACH_DATA[key];
      if (!data || !approachPanel) return;

      approachBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      approachPanel.innerHTML = `
        <h3 class="approach-title">${data.title}</h3>
        <p class="approach-desc">${data.desc}</p>
      `;

      if (hasGSAP && !prefersReducedMotion) {
        window.gsap.fromTo(approachPanel, { opacity: 0.4, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
      }
    });
  });

  // Animated Counters
  const counters = document.querySelectorAll('.counter');
  counters.forEach((el) => {
    const target = Number(el.getAttribute('data-target') || 0);
    if (prefersReducedMotion || !hasGSAP || !hasScrollTrigger) {
      el.textContent = String(target);
      return;
    }

    const obj = { val: 0 };
    window.gsap.to(obj, {
      val: target,
      duration: 1.4,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true
      },
      onUpdate: () => {
        el.textContent = String(Math.round(obj.val));
      }
    });
  });

  /* ========================================================================
     8. SKILLS CATEGORY FILTER
     ======================================================================== */
  const filterPills = document.querySelectorAll('.filter-pill');
  const skillCards = document.querySelectorAll('.skill-card');

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const filter = pill.getAttribute('data-filter');
      filterPills.forEach((p) => {
        p.classList.remove('active');
        p.setAttribute('aria-selected', 'false');
      });
      pill.classList.add('active');
      pill.setAttribute('aria-selected', 'true');

      const visibleCards = [];
      skillCards.forEach((card) => {
        const match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) visibleCards.push(card);
      });

      if (hasGSAP && !prefersReducedMotion && visibleCards.length) {
        window.gsap.fromTo(
          visibleCards,
          { opacity: 0, y: 18, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.42, stagger: 0.04, ease: 'power3.out' }
        );
      }

      if (hasScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
    });
  });

  /* ========================================================================
     9. PROJECT HORIZONTAL SCROLL & ARCHITECTURE MODAL
     ======================================================================== */
  const PROJECT_DETAILS = {
    '01': {
      title: 'AUTOMATED SUBMISSION MONITORING PLATFORM',
      overline: 'AUTOMATION & QA INFRASTRUCTURE',
      stack: ['PHP', 'MySQL', 'Node.js', 'Playwright'],
      summary: 'A scheduled monitoring and verification system engineered to validate critical multi-step submission workflows, confirm generated PDF downloads, capture visual evidence, and trigger real-time email alerts.',
      flow: [
        { step: '01 // SCHEDULE', text: 'Node.js cron runner triggers verification suites at configured intervals.' },
        { step: '02 // EXECUTE', text: 'Playwright simulates real user inputs through final form submission.' },
        { step: '03 // VERIFY', text: 'Validates PDF download integrity and captures full-page screenshots.' },
        { step: '04 // LOG & ALERT', text: 'PHP + MySQL store run telemetry and dispatch email notifications.' }
      ],
      features: [
        'Automated submission monitoring',
        'Final form submission verification',
        'PDF download verification',
        'Screenshot capture',
        'Email notification workflows',
        'Scheduled monitoring'
      ]
    },
    '02': {
      title: 'GLOBAL CMS & WORKFLOW PLATFORM',
      overline: 'ENTERPRISE CMS & PORTAL WORKFLOWS',
      stack: ['HubSpot', 'HubDB', 'HubL', 'JavaScript', 'PHP'],
      summary: 'A multi-region CMS and workflow architecture combining HubSpot HubL templates, structured HubDB tables, custom voting interactions, file handling, and API-connected dashboards.',
      flow: [
        { step: '01 // MULTI-REGION', text: 'HubL templates adapt dynamically across regional structures and portals.' },
        { step: '02 // HUBDB DATA', text: 'Structured HubDB tables power dynamic submission listings and filters.' },
        { step: '03 // WORKFLOWS', text: 'Interactive voting functionality and custom stakeholder dashboards.' },
        { step: '04 // INTEGRATIONS', text: 'PHP services handle file management and external API synchronization.' }
      ],
      features: [
        'Multi-region CMS workflows',
        'Dynamic submission systems',
        'Voting functionality',
        'Custom dashboards',
        'File management',
        'API integrations'
      ]
    },
    '03': {
      title: 'PAYMENT & CRM INTEGRATION',
      overline: 'SERVER-SIDE BILLING & CRM SYNC',
      stack: ['PHP', 'Stripe', 'HubSpot', 'Webhooks'],
      summary: 'A secure server-side payment and CRM synchronization layer connecting Stripe transaction events directly to HubSpot records via verified webhooks.',
      flow: [
        { step: '01 // CHECKOUT', text: 'Server-side PHP session initialization with Stripe payment workflows.' },
        { step: '02 // WEBHOOK', text: 'Signed webhook listener verifies incoming payment event payloads.' },
        { step: '03 // SYNC', text: 'Payment status synchronization updates corresponding HubSpot CRM entities.' },
        { step: '04 // AUTOMATION', text: 'Triggers downstream status updates without manual reconciliation.' }
      ],
      features: [
        'Secure server-side payment workflows',
        'Payment status synchronization',
        'CRM integration',
        'Webhook-based automation'
      ]
    },
    '04': {
      title: 'WORDPRESS & SHOPIFY DEVELOPMENT',
      overline: 'BESPOKE THEMES & STOREFRONTS',
      stack: ['PHP', 'WordPress', 'Shopify', 'JavaScript', 'CSS'],
      summary: 'Custom theme development and storefront optimization spanning WordPress editorial architectures and Shopify ecommerce experiences.',
      flow: [
        { step: '01 // THEME BUILD', text: 'Custom WordPress PHP templates and Shopify Liquid theme components.' },
        { step: '02 // RESPONSIVE UI', text: 'Fluid CSS3 layouts tailored across desktop, tablet, and mobile screens.' },
        { step: '03 // COMMERCE UX', text: 'Targeted storefront and cart interaction improvements.' },
        { step: '04 // INTERACTIVITY', text: 'Vanilla JavaScript enhancements for smooth frontend responsiveness.' }
      ],
      features: [
        'Custom theme development',
        'Responsive UI',
        'CMS customization',
        'Ecommerce improvements',
        'Frontend interactions'
      ]
    },
    '05': {
      title: 'HEADLESS WORDPRESS & REACT PLATFORM',
      overline: 'DECOUPLED CMS ARCHITECTURE',
      stack: ['WordPress', 'React', 'REST API', 'GraphQL', 'JavaScript'],
      summary: 'A decoupled WordPress content architecture serving structured editorial data to a fast, component-driven React frontend via REST and GraphQL endpoints.',
      flow: [
        { step: '01 // EDITORIAL CMS', text: 'WordPress manages structured content models, media, and custom fields.' },
        { step: '02 // API LAYER', text: 'WP REST & GraphQL endpoints expose cached, typed content payloads.' },
        { step: '03 // REACT UI', text: 'Component-based React frontend renders routes with smooth transitions.' },
        { step: '04 // PERFORMANCE', text: 'Decoupled architecture isolates editorial admin from client delivery.' }
      ],
      features: [
        'Decoupled WordPress editorial backend',
        'React component-driven frontend',
        'Custom REST & GraphQL endpoints',
        'Dynamic routing & state caching',
        'Seamless API content preview'
      ]
    },
    '06': {
      title: 'PHP + CHROMIUM DESKTOP APPLICATION',
      overline: 'NATIVE DESKTOP RUNTIME',
      stack: ['PHP', 'Chromium', 'JavaScript', 'HTML5', 'CSS3'],
      summary: 'A standalone cross-platform desktop application combining a local PHP runtime with an embedded Chromium UI shell for offline-capable workflows and native file handling.',
      flow: [
        { step: '01 // RUNTIME BOOT', text: 'Embedded PHP server initializes local routes without external hosting.' },
        { step: '02 // CHROMIUM SHELL', text: 'Chromium window renders reactive HTML5/CSS3/JS desktop interfaces.' },
        { step: '03 // LOCAL DATA', text: 'Structured local persistence handles offline operations reliably.' },
        { step: '04 // PACKAGING', text: 'Distributed as a self-contained desktop executable with native file access.' }
      ],
      features: [
        'Embedded PHP + Chromium runtime',
        'Offline-ready local data workflows',
        'Native file & export handling',
        'Responsive desktop window UI',
        'Self-contained packaging'
      ]
    }
  };

  const projectModal = document.getElementById('project-modal');
  const projectModalBody = document.getElementById('project-modal-body');

  function openProjectModal(projectId) {
    const data = PROJECT_DETAILS[projectId];
    if (!data || !projectModal || !projectModalBody) return;

    projectModalBody.innerHTML = `
      <span class="mono-label text-cyan">PROJECT ${projectId} // ${data.overline}</span>
      <h3 id="modal-project-title" class="project-title mt-2">${data.title}</h3>
      <p class="project-summary mt-3">${data.summary}</p>
      <div class="project-tech-pills">
        ${data.stack.map((tech) => `<span>${tech}</span>`).join('')}
      </div>
      <h4 class="mono-label mt-4 mb-2">SYSTEM ARCHITECTURE FLOW</h4>
      <div class="modal-flow-grid">
        ${data.flow
          .map(
            (item) => `
          <div class="modal-flow-step">
            <span>${item.step}</span>
            <p class="mb-0 small text-secondary">${item.text}</p>
          </div>`
          )
          .join('')}
      </div>
      <h4 class="mono-label mt-4 mb-2">KEY CAPABILITIES</h4>
      <ul class="project-features mb-0">
        ${data.features.map((feat) => `<li>${feat}</li>`).join('')}
      </ul>
    `;

    projectModal.classList.add('is-open');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (lenis) lenis.stop();
  }

  function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.remove('is-open');
    projectModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lenis) lenis.start();
  }

  document.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.getAttribute('data-open-project')));
  });

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeProjectModal);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProjectModal();
      setMobileMenu(false);
    }
  });

  // Setup Rich Scroll Animations (No Horizontal Slider)
  function initScrollAnimations() {
    if (prefersReducedMotion || !hasGSAP || !hasScrollTrigger) return;

    // Split section headlines into masked word reveals
    document.querySelectorAll('.split-lines').forEach((heading) => {
      if (heading.dataset.linesSplit === 'true') return;
      const text = heading.textContent.trim().replace(/\s+/g, ' ');
      heading.setAttribute('aria-label', text);
      heading.textContent = '';

      const wordEls = [];
      const words = text.split(' ');
      words.forEach((word, idx) => {
        const clip = document.createElement('span');
        clip.className = 'split-line-clip';
        clip.setAttribute('aria-hidden', 'true');

        const inner = document.createElement('span');
        inner.className = 'split-line-word';
        inner.textContent = word;
        clip.appendChild(inner);
        heading.appendChild(clip);
        wordEls.push(inner);

        if (idx < words.length - 1) {
          heading.appendChild(document.createTextNode(' '));
        }
      });

      heading.dataset.linesSplit = 'true';

      window.gsap.from(wordEls, {
        yPercent: 115,
        opacity: 0,
        duration: 0.75,
        stagger: 0.045,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: heading,
          start: 'top 86%',
          once: true
        }
      });
    });

    // Generic section reveal-up blocks
    window.gsap.utils.toArray('.reveal-up').forEach((el) => {
      window.gsap.from(el, {
        y: 34,
        opacity: 0,
        duration: 0.78,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });

    // Staggered Skill Cards Grid Reveal
    window.ScrollTrigger.batch('.skill-card', {
      start: 'top 88%',
      once: true,
      onEnter: (batch) => {
        window.gsap.fromTo(
          batch,
          { y: 30, opacity: 0, scale: 0.95 },
          { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.05, ease: 'power3.out', overwrite: true }
        );
      }
    });

    // Vertical Project Cards: 3D perspective entrance + individual image mask reveal
    window.gsap.utils.toArray('.reveal-project').forEach((panel) => {
      window.gsap.from(panel, {
        y: 55,
        opacity: 0,
        rotateX: 6,
        transformPerspective: 1000,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: panel,
          start: 'top 84%',
          once: true
        }
      });

      const imgWrap = panel.querySelector('.project-visual-wrap.image-reveal');
      if (imgWrap) {
        window.gsap.from(imgWrap, {
          clipPath: 'inset(0 100% 0 0)',
          duration: 0.95,
          ease: 'power3.inOut',
          scrollTrigger: {
            trigger: panel,
            start: 'top 82%',
            once: true
          }
        });
      }
    });

    // Parallax card in About section (desktop)
    window.gsap.utils.toArray('[data-parallax-speed]').forEach((el) => {
      if (window.innerWidth < 992) return;
      window.gsap.to(el, {
        y: -38,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    });

    // Experience SVG Spine Progress Draw & Active Node Pulse
    const spineProgress = document.querySelector('.timeline-spine-progress');
    if (spineProgress && typeof spineProgress.getTotalLength === 'function') {
      const len = spineProgress.getTotalLength();
      spineProgress.style.strokeDasharray = `${len}`;
      spineProgress.style.strokeDashoffset = `${len}`;

      window.gsap.to(spineProgress, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '.timeline-wrapper',
          start: 'top 72%',
          end: 'bottom 78%',
          scrub: true
        }
      });
    }

    window.gsap.utils.toArray('.reveal-timeline').forEach((item) => {
      window.gsap.from(item, {
        x: 34,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 86%',
          once: true
        }
      });

      window.ScrollTrigger.create({
        trigger: item,
        start: 'top 62%',
        end: 'bottom 42%',
        onEnter: () => item.classList.add('is-active'),
        onEnterBack: () => item.classList.add('is-active'),
        onLeaveBack: () => item.classList.remove('is-active')
      });
    });

    window.addEventListener('load', () => {
      if (hasScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
    });
  }

  initScrollAnimations();

  /* ========================================================================
     10. CONTACT: COPY EMAIL TO CLIPBOARD
     ======================================================================== */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyBadge = document.getElementById('copy-badge');

  if (copyEmailBtn && copyBadge) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-copy-email') || '';
      if (!email) return;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const tempInput = document.createElement('input');
          tempInput.value = email;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }
        copyBadge.textContent = 'COPIED ✓';
        setTimeout(() => {
          copyBadge.textContent = 'COPY';
        }, 2200);
      } catch {
        copyBadge.textContent = 'EMAIL READY';
      }
    });
  }
})();
