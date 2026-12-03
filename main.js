/* =============================================
   SUJAN NEPAL — PORTFOLIO JS
   Three.js hero + cursor + counters + interactions
============================================= */

const prefersReduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

const currentYear = document.getElementById('currentYear');
if (currentYear) currentYear.textContent = new Date().getFullYear();

/* ===== LOADER ===== */
window.addEventListener('load', () => {
  const delay = prefersReduce ? 250 : 2000;
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (!loader) return;
    loader.classList.add('hidden');
    setTimeout(() => loader.remove(), 600);
  }, delay);
});

/* ===== CUSTOM CURSOR ===== */
(function initCursor() {
  if (prefersReduce) return;
  const dot = document.getElementById('cursor-dot');
  const outline = document.getElementById('cursor-outline');
  if (!dot || !outline) return;

  let dotX = 0, dotY = 0, outX = 0, outY = 0;

  document.addEventListener('mousemove', (e) => {
    dotX = e.clientX; dotY = e.clientY;
    dot.style.left = dotX + 'px';
    dot.style.top = dotY + 'px';
  }, { passive: true });

  function animateOutline() {
    outX += (dotX - outX) * 0.15;
    outY += (dotY - outY) * 0.15;
    outline.style.left = outX + 'px';
    outline.style.top = outY + 'px';
    requestAnimationFrame(animateOutline);
  }
  animateOutline();

  // Enlarge cursor on interactive elements
  const interactive = 'a, button, [role="button"], input, textarea, .skill-card, .project-card';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactive)) {
      dot.style.transform = 'translate(-50%, -50%) scale(2)';
      outline.style.width = '56px';
      outline.style.height = '56px';
      outline.style.borderColor = 'rgba(6,182,212,0.7)';
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactive)) {
      dot.style.transform = 'translate(-50%, -50%) scale(1)';
      outline.style.width = '36px';
      outline.style.height = '36px';
      outline.style.borderColor = 'rgba(6,182,212,0.5)';
    }
  });
})();

/* ===== NAVBAR ===== */
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  if (!navbar) return;
  navbar.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !navLinks?.classList.contains('open')) return;
  navLinks.classList.remove('open');
  hamburger?.setAttribute('aria-expanded', 'false');
});

/* ===== BACK TO TOP ===== */
(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ===== THREE.JS HERO ===== */
(function initThree() {
  try {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas || typeof THREE === 'undefined') return;
    if (prefersReduce) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth <= 768 ? 1.5 : 2));

    const hero = document.getElementById('hero') || canvas.parentElement;
    const sizeFor = () => {
      const rect = (hero || canvas).getBoundingClientRect();
      return { w: Math.max(1, Math.floor(rect.width)), h: Math.max(1, Math.floor(rect.height)) };
    };
    const initial = sizeFor();
    renderer.setSize(initial.w, initial.h, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, initial.w / initial.h, 0.1, 100);
    camera.position.set(0, 0, 11);

    const orrery = new THREE.Group();
    scene.add(orrery);

    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = glowCanvas.height = 128;
    const glowContext = glowCanvas.getContext('2d');
    if (!glowContext) throw new Error('Could not create the hero glow texture.');
    const glowGradient = glowContext.createRadialGradient(64, 64, 2, 64, 64, 64);
    glowGradient.addColorStop(0, 'rgba(86, 54, 220, 0.52)');
    glowGradient.addColorStop(0.35, 'rgba(28, 139, 190, 0.2)');
    glowGradient.addColorStop(1, 'rgba(6, 6, 16, 0)');
    glowContext.fillStyle = glowGradient;
    glowContext.fillRect(0, 0, 128, 128);
    const glowTexture = new THREE.CanvasTexture(glowCanvas);
    const glowMaterial = new THREE.SpriteMaterial({ map: glowTexture, transparent: true, depthWrite: false, opacity: 0.8 });
    const glow = new THREE.Sprite(glowMaterial);
    glow.scale.set(5.4, 5.4, 1);
    glow.position.z = -0.8;
    orrery.add(glow);

    const sphereGeo = new THREE.SphereGeometry(0.76, 40, 40);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: 0x11152f,
      metalness: 0.55,
      roughness: 0.28,
      emissive: 0x392184,
      emissiveIntensity: 0.7
    });
    const planet = new THREE.Mesh(sphereGeo, sphereMat);
    orrery.add(planet);

    const shellGeo = new THREE.SphereGeometry(0.82, 24, 24);
    const shellMat = new THREE.MeshBasicMaterial({ color: 0x8b7bff, wireframe: true, transparent: true, opacity: 0.16 });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    orrery.add(shell);

    const ringSpecs = [
      { radius: 1.45, tube: 0.018, color: 0x55dff2, opacity: 0.72, x: Math.PI / 2.8, y: 0.15 },
      { radius: 1.85, tube: 0.012, color: 0x9b75ff, opacity: 0.52, x: Math.PI / 3.1, y: -0.3 },
      { radius: 2.18, tube: 0.009, color: 0xf472b6, opacity: 0.34, x: Math.PI / 2.3, y: 0.55 }
    ];
    const outerRingRadius = Math.max(...ringSpecs.map(({ radius }) => radius));
    const ringGeometries = [];
    const ringMaterials = [];
    const rings = ringSpecs.map(({ radius, tube, color, opacity, x, y }) => {
      const geometry = new THREE.TorusGeometry(radius, tube, 8, 120);
      const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
      const ring = new THREE.Mesh(geometry, material);
      ring.rotation.set(x, y, 0);
      orrery.add(ring);
      ringGeometries.push(geometry);
      ringMaterials.push(material);
      return ring;
    });

    const satelliteGeo = new THREE.SphereGeometry(0.075, 16, 16);
    const satelliteMat = new THREE.MeshBasicMaterial({ color: 0x9af5ff });
    const satellite = new THREE.Mesh(satelliteGeo, satelliteMat);
    satellite.position.set(1.45, 0, 0);
    rings[0].add(satellite);

    // Fine points add depth without competing with the hero text.
    const pointsCount = window.innerWidth <= 768 ? 280 : 520;
    const positions = new Float32Array(pointsCount * 3);
    const colors = new Float32Array(pointsCount * 3);
    const palette = [new THREE.Color('#7c3aed'), new THREE.Color('#06b6d4'), new THREE.Color('#f472b6'), new THREE.Color('#a78bfa')];
    for (let i = 0; i < pointsCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 2] = -2.5 - Math.random() * 5;
      const c = palette[(Math.random() * palette.length) | 0];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const pMat = new THREE.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.68, depthWrite: false });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    scene.add(new THREE.AmbientLight(0x9db5ff, 0.65));
    const dLight = new THREE.PointLight(0x9775ff, 3.2, 9);
    dLight.position.set(2, 2, 3);
    scene.add(dLight);
    const dLight2 = new THREE.PointLight(0x06b6d4, 2, 8);
    dLight2.position.set(-2, -1.5, 2);
    scene.add(dLight2);

    let targetX = 0, targetY = 0, mouseX = 0, mouseY = 0;
    const imageFrame = hero.querySelector('.hero-image-frame');
    const placeOrrery = () => {
      const heroRect = hero.getBoundingClientRect();
      const width = heroRect.width;
      const height = heroRect.height;
      const isMobile = width <= 768;
      const frameRect = imageFrame?.getBoundingClientRect();
      const imageCenterX = frameRect
        ? frameRect.left + frameRect.width / 2 - heroRect.left
        : width / 2;
      const imageCenterY = frameRect
        ? frameRect.top + frameRect.height / 2 - heroRect.top
        : height / 2;
      const worldHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const pixelsPerWorldUnit = height / worldHeight;
      const targetDiameter = Math.min((frameRect?.width || width * 0.3) + (isMobile ? 96 : 120), width * 0.94);
      const scale = targetDiameter / (2 * outerRingRadius * pixelsPerWorldUnit);

      orrery.position.set(
        (imageCenterX / width - 0.5) * worldHeight * camera.aspect,
        (0.5 - imageCenterY / height) * worldHeight,
        0
      );
      orrery.scale.setScalar(Math.min(isMobile ? 1.05 : 1.35, Math.max(0.55, scale)));
    };
    placeOrrery();
    const onMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (window.matchMedia('(pointer: fine)').matches) {
      document.addEventListener('mousemove', onMove, { passive: true });
    }

    let animId;
    let last = performance.now();
    function animate() {
      animId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now * 0.001;
      mouseX += (targetX - mouseX) * (1 - Math.pow(0.001, dt));
      mouseY += (targetY - mouseY) * (1 - Math.pow(0.001, dt));
      orrery.rotation.y = t * 0.12 + mouseX * 0.12;
      orrery.rotation.x = Math.sin(t * 0.35) * 0.08 + mouseY * 0.08;
      rings[0].rotation.z = t * 0.18;
      rings[1].rotation.z = -t * 0.12;
      rings[2].rotation.z = t * 0.08;
      shell.rotation.y = -t * 0.08;
      points.rotation.y = -t * 0.012;
      renderer.render(scene, camera);
    }
    const start = () => { if (!animId) animate(); };
    const stop = () => { if (animId) cancelAnimationFrame(animId); animId = undefined; };
    start();

    const onResize = () => {
      const { w, h } = sizeFor();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, w <= 768 ? 1.5 : 2));
      placeOrrery();
    };
    window.addEventListener('resize', onResize, { passive: true });

    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);

    window.addEventListener('pagehide', () => {
      stop();
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      [pGeo, pMat, sphereGeo, sphereMat, shellGeo, shellMat, satelliteGeo, satelliteMat, glowTexture, glowMaterial, ...ringGeometries, ...ringMaterials].forEach(o => o.dispose?.());
    });
  } catch (err) {
    console.warn('Hero 3D unavailable:', err);
  }
})();

/* ===== PARTICLES ===== */
(function spawnParticles() {
  if (prefersReduce) return;
  const container = document.getElementById('particles');
  if (!container) return;
  const colors = ['#7c3aed', '#06b6d4', '#f472b6', '#a78bfa'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 2;
    const color = colors[Math.floor(Math.random() * colors.length)];
    p.style.cssText = `width:${size}px;height:${size}px;background:${color};left:${Math.random()*100}%;animation-duration:${Math.random()*15+10}s;animation-delay:${Math.random()*10}s;box-shadow:0 0 ${size*2}px ${color};`;
    container.appendChild(p);
  }
})();

/* ===== TYPING ANIMATION ===== */
(function typeEffect() {
  const el = document.getElementById('typed-text');
  if (!el) return;
  const phrases = [
    'BIT Student | 7th Semester',
    'Java + SQL · Medical Management System ☕',
    'Learning Web Development 🌐',
    'Arduino Enthusiast 🤖',
    'Photography Lover 📷',
    'Curious about Tech 🚀',
  ];
  if (prefersReduce) { el.textContent = phrases[0]; return; }
  let phraseIndex = 0, charIndex = 0, deleting = false;
  function type() {
    const current = phrases[phraseIndex];
    if (!deleting) {
      el.textContent = current.substring(0, ++charIndex);
      if (charIndex === current.length) { deleting = true; setTimeout(type, 2200); return; }
    } else {
      el.textContent = current.substring(0, --charIndex);
      if (charIndex === 0) { deleting = false; phraseIndex = (phraseIndex + 1) % phrases.length; }
    }
    setTimeout(type, deleting ? 45 : 75);
  }
  setTimeout(type, 1400);
})();

/* ===== STAT COUNTERS ===== */
(function initCounters() {
  const nums = document.querySelectorAll('.stat-num[data-target]');
  if (!nums.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-target'), 10);
      let current = 0;
      const increment = target / 40;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) { el.textContent = target; clearInterval(timer); }
        else el.textContent = Math.floor(current);
      }, 40);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });
  nums.forEach(el => observer.observe(el));
})();

/* ===== SKILL BARS ===== */
(function animateSkills() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.skill-fill').forEach(bar => {
        bar.style.width = bar.getAttribute('data-width') + '%';
      });
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.2 });
  const skillsSection = document.getElementById('skills');
  if (skillsSection) observer.observe(skillsSection);
})();

/* ===== SCROLL ANIMATIONS ===== */
(function scrollAnim() {
  const items = document.querySelectorAll('[data-aos]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (!entry.isIntersecting) return;
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  items.forEach(el => observer.observe(el));
})();

/* ===== ACTIVE NAV ===== */
(function activeNav() {
  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-links a');
  let raf = 0;
  function update() {
    raf = 0;
    let current = '';
    sections.forEach(sec => { if (window.scrollY >= sec.offsetTop - 130) current = sec.id; });
    links.forEach(link => link.classList.toggle('active', link.getAttribute('href') === '#' + current));
  }
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  update();
})();

/* ===== EMAILJS CONTACT FORM ===== */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const msg = document.getElementById('formMsg');
  const btn = form.querySelector('button[type="submit"]');
  const btnText = btn?.querySelector('.btn-text');
  const serviceId = form.dataset.serviceId || 'YOUR_SERVICE_ID';
  const templateId = form.dataset.templateId || 'YOUR_TEMPLATE_ID';
  const publicKey = form.dataset.publicKey || 'YOUR_PUBLIC_KEY_HERE';

  const nameInput = form.querySelector('input[name="name"]');
  const emailInput = form.querySelector('input[name="email"]');
  const messageInput = form.querySelector('textarea[name="message"]');

  const setMessage = (text, color) => {
    if (!msg) return;
    msg.textContent = text;
    msg.style.color = color;
  };

  const trimValue = (element) => (element?.value || '').trim();
  const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  if (publicKey && publicKey !== 'YOUR_PUBLIC_KEY_HERE' && typeof emailjs !== 'undefined') {
    emailjs.init(publicKey);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = trimValue(nameInput);
    const email = trimValue(emailInput);
    const message = trimValue(messageInput);

    // Basic beginner-friendly validation before sending the email.
    if (name.length < 2) {
      setMessage('Please enter your name.', 'var(--neon3)');
      nameInput?.focus();
      return;
    }
    if (!isValidEmail(email)) {
      setMessage('Please enter a valid email address.', 'var(--neon3)');
      emailInput?.focus();
      return;
    }
    if (message.length < 10) {
      setMessage('Your message should be at least 10 characters.', 'var(--neon3)');
      messageInput?.focus();
      return;
    }

    if (serviceId === 'YOUR_SERVICE_ID' || templateId === 'YOUR_TEMPLATE_ID' || publicKey === 'YOUR_PUBLIC_KEY_HERE') {
      setMessage('Set up your EmailJS Service ID, Template ID, and Public Key first.', 'var(--neon3)');
      return;
    }

    if (typeof emailjs === 'undefined') {
      setMessage('EmailJS failed to load. Check your internet connection and reload the page.', 'var(--neon3)');
      return;
    }

    const formData = {
      from_name: name,
      from_email: email,
      reply_to: email,
      message,
      to_email: 'sujann045@gmail.com'
    };

    if (btn) btn.disabled = true;
    if (btnText) btnText.textContent = 'Sending...';
    setMessage('Sending your message...', 'var(--neon2)');

    try {
      await emailjs.send(serviceId, templateId, formData);
      form.reset();
      setMessage('Message sent successfully. I will reply soon.', '#22c55e');
    } catch (error) {
      console.error('EmailJS error:', error);
      setMessage('Message could not be sent. Please email me directly at sujann045@gmail.com.', 'var(--neon3)');
    } finally {
      if (btn) btn.disabled = false;
      if (btnText) btnText.textContent = 'Send Message';
      setTimeout(() => {
        if (msg && msg.textContent) msg.textContent = '';
      }, 6500);
    }
  });
})();
