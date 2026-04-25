/* ═══════════════════════════════════════════════════════════
   SHIVAM GAWADE PORTFOLIO — script.js
   Systems:
   1. Loader (Big Bang → Wormhole → Hero)
   2. Three.js Space Scene (Stars · Nebula Shader · Section Objects)
   3. Particle Name Assembly (Hero)
   4. Lenis Smooth Scroll
   5. GSAP ScrollTrigger (All Sections)
   6. Cursor System (Dot · Ring · Comet Trail · States)
   7. Experience Horizontal Scroll
   8. Project Card Tilt + Flip
   9. Skills Constellation (Canvas 2D)
   10. Achievements Terminal Reveal
   11. Education Gauge + Progress
   12. Contact Black Hole Canvas
   13. Magnetic Buttons
   14. Counter Animations
   15. Scroll Progress Bar
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ─── GSAP SETUP ────────────────────────────────────────── */
gsap.registerPlugin(ScrollTrigger);

/* ─── GLOBAL STATE ───────────────────────────────────────── */
const mouse = { x: 0, y: 0, nx: 0, ny: 0 }; // nx/ny = normalized -1..1
let lenis;
let threeScene, threeCamera, threeRenderer;
let starField, nebulaPlane;
let isLoaded = false;

/* ═══════════════════════════════════════════════════════════
   1. LOADER SEQUENCE
   Big Bang particle explosion → system log → wormhole wipe
═══════════════════════════════════════════════════════════ */
(function initLoader() {
  const loaderCanvas = document.getElementById('loader-canvas');
  const ctx = loaderCanvas.getContext('2d');
  let W, H, particles = [], animId;

  function resizeLoader() {
    W = loaderCanvas.width  = window.innerWidth;
    H = loaderCanvas.height = window.innerHeight;
  }
  resizeLoader();
  window.addEventListener('resize', resizeLoader);

  /* Big-bang particles */
  function spawnBang() {
    particles = [];
    const cx = W / 2, cy = H / 2;
    for (let i = 0; i < 220; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 0.5;
      particles.push({
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1, decay: Math.random() * 0.012 + 0.006,
        r: Math.random() * 2 + 0.5,
        color: Math.random() > 0.5 ? '0,245,255' : '57,255,20',
      });
    }
  }

  function tickLoader() {
    ctx.fillStyle = 'rgba(2,4,9,0.18)';
    ctx.fillRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.98; p.vy *= 0.98;
      p.life -= p.decay;
      if (p.life <= 0) return;
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${p.color})`;
      ctx.shadowColor = `rgb(${p.color})`;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.restore();
    });
    animId = requestAnimationFrame(tickLoader);
  }

  /* Progress counter */
  const bar   = document.getElementById('loader-bar');
  const pct   = document.getElementById('loader-pct');
  const logLines = document.querySelectorAll('.log-line');
  let progress = 0;

  function runProgress() {
    const target = 100;
    const iv = setInterval(() => {
      progress = Math.min(progress + Math.random() * 5 + 1.5, target);
      bar.style.width = progress + '%';
      pct.textContent = String(Math.floor(progress)).padStart(3,'0') + '%';

      // Show log lines progressively
      if (progress > 15)  logLines[0]?.classList.add('visible');
      if (progress > 35)  logLines[1]?.classList.add('visible');
      if (progress > 60)  logLines[2]?.classList.add('visible');
      if (progress > 85)  logLines[3]?.classList.add('visible');

      if (progress >= target) {
        clearInterval(iv);
        setTimeout(finishLoader, 500);
      }
    }, 55);
  }

  function finishLoader() {
    cancelAnimationFrame(animId);
    const loader = document.getElementById('loader');
    gsap.to(loader, {
      scaleY: 0,
      transformOrigin: 'top center',
      duration: 0.8,
      ease: 'power4.in',
      onComplete: () => {
        loader.style.display = 'none';
        isLoaded = true;
        startHeroSequence();
      }
    });
  }

  /* Boot */
  spawnBang();
  tickLoader();
  setTimeout(runProgress, 300);
})();

/* ═══════════════════════════════════════════════════════════
   2. THREE.JS SPACE SCENE
═══════════════════════════════════════════════════════════ */
(function initThree() {
  const canvas = document.getElementById('space-canvas');
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
  camera.position.z = 5;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  threeScene    = scene;
  threeCamera   = camera;
  threeRenderer = renderer;

  /* ─ STAR FIELD ────────────────────────────────────────── */
  const starCount = window.innerWidth < 768 ? 1200 : 2400;
  const starGeo   = new THREE.BufferGeometry();
  const starPos   = new Float32Array(starCount * 3);
  const starCol   = new Float32Array(starCount * 3);
  const starSize  = new Float32Array(starCount);

  for (let i = 0; i < starCount; i++) {
    starPos[i*3]   = (Math.random() - 0.5) * 40;
    starPos[i*3+1] = (Math.random() - 0.5) * 40;
    starPos[i*3+2] = (Math.random() - 0.5) * 40;
    const t = Math.random();
    if (t < 0.5) {
      starCol[i*3]=0; starCol[i*3+1]=0.96; starCol[i*3+2]=1; // cyan
    } else if (t < 0.75) {
      starCol[i*3]=0.22; starCol[i*3+1]=1; starCol[i*3+2]=0.08; // green
    } else {
      starCol[i*3]=0.48; starCol[i*3+1]=0.18; starCol[i*3+2]=1; // purple
    }
    starSize[i] = Math.random() * 1.5 + 0.3;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color',    new THREE.BufferAttribute(starCol, 3));
  starGeo.setAttribute('size',     new THREE.BufferAttribute(starSize, 1));

  const starMat = new THREE.PointsMaterial({
    size: 0.04, vertexColors: true,
    transparent: true, opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false, sizeAttenuation: true,
  });
  starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  /* ─ NEBULA SHADER PLANE ────────────────────────────────── */
  const nebulaVert = `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position, 1.0); }
  `;
  const nebulaFrag = `
    precision mediump float;
    uniform float uTime;
    uniform vec2  uMouse;
    varying vec2  vUv;

    float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p) {
      vec2 i=floor(p), f=fract(p);
      f = f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
    }
    float fbm(vec2 p) {
      float v=0., a=0.5;
      for(int i=0;i<6;i++){ v+=a*noise(p); p*=2.1; a*=0.5; }
      return v;
    }

    void main() {
      vec2 uv = vUv + uMouse * 0.015;
      float n1 = fbm(uv * 2.8 + uTime * 0.06);
      float n2 = fbm(uv * 1.8 - uTime * 0.04 + vec2(4.3, 1.7));
      float n3 = fbm(uv * 4.2 + uTime * 0.03 + vec2(-2.1, 3.4));

      vec3 cyan   = vec3(0.0,  0.96, 1.0);
      vec3 purple = vec3(0.48, 0.18, 1.0);
      vec3 green  = vec3(0.22, 1.0,  0.08);
      vec3 deep   = vec3(0.01, 0.02, 0.06);

      vec3 col = mix(deep, cyan,   n1 * n2 * 0.6);
      col = mix(col, purple, n2 * n3 * 0.35);
      col = mix(col, green,  n3 * n1 * 0.15);

      float alpha = (n1 * n2 + n2 * n3) * 0.55;
      alpha = clamp(alpha, 0.0, 0.38);

      gl_FragColor = vec4(col, alpha);
    }
  `;
  const nebulaUniforms = {
    uTime:  { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
  };
  const nebulaMat = new THREE.ShaderMaterial({
    vertexShader: nebulaVert,
    fragmentShader: nebulaFrag,
    uniforms: nebulaUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  nebulaPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), nebulaMat);
  scene.add(nebulaPlane);

  /* ─ SECTION OBJECTS ────────────────────────────────────── */
  // Torus knot in hero area
  const torusGeo = new THREE.TorusKnotGeometry(1.2, 0.35, 120, 16, 2, 3);
  const torusMat = new THREE.MeshBasicMaterial({
    color: 0x00f5ff, wireframe: true,
    transparent: true, opacity: 0.12,
  });
  const torusKnot = new THREE.Mesh(torusGeo, torusMat);
  torusKnot.position.set(4.5, 0, -3);
  scene.add(torusKnot);

  // Icosahedron for about section
  const icoGeo = new THREE.IcosahedronGeometry(1.4, 1);
  const icoMat = new THREE.MeshBasicMaterial({
    color: 0x39ff14, wireframe: true,
    transparent: true, opacity: 0,
  });
  const icosahedron = new THREE.Mesh(icoGeo, icoMat);
  icosahedron.position.set(-5, 0, -4);
  scene.add(icosahedron);

  // Ring system for contact black hole
  const ringGeo = new THREE.TorusGeometry(2.5, 0.06, 8, 80);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x00f5ff, transparent: true, opacity: 0,
  });
  const contactRing = new THREE.Mesh(ringGeo, ringMat);
  contactRing.rotation.x = Math.PI * 0.38;
  contactRing.position.set(0, 0, -5);
  scene.add(contactRing);

  /* ─ ANIMATION LOOP ─────────────────────────────────────── */
  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; });

  function animate() {
    requestAnimationFrame(animate);
    const t = performance.now() * 0.001;

    // Nebula uniforms
    nebulaUniforms.uTime.value  = t;
    nebulaUniforms.uMouse.value.set(mouse.nx * 0.5, mouse.ny * 0.5);

    // Star field reaction to mouse + scroll
    starField.rotation.x = mouse.ny * 0.06 + scrollY * 0.00008;
    starField.rotation.y = mouse.nx * 0.08 + t * 0.02;

    // Warp: on fast scroll make stars elongate (via opacity pulse)
    starMat.opacity = 0.6 + Math.abs(Math.sin(t * 0.5)) * 0.15;

    // Torus knot
    torusKnot.rotation.x = t * 0.18;
    torusKnot.rotation.y = t * 0.12;

    // Icosahedron
    icosahedron.rotation.x = t * 0.15;
    icosahedron.rotation.y = t * 0.22;

    // Contact ring
    contactRing.rotation.z = t * 0.08;

    renderer.render(scene, camera);
  }
  animate();

  /* Scroll-triggered object reveals */
  ScrollTrigger.create({
    trigger: '#about',
    start: 'top center',
    end: 'bottom center',
    onEnter:  () => gsap.to(icoMat, { opacity: 0.15, duration: 1 }),
    onLeave:  () => gsap.to(icoMat, { opacity: 0,    duration: 0.6 }),
    onEnterBack: () => gsap.to(icoMat, { opacity: 0.15, duration: 1 }),
    onLeaveBack: () => gsap.to(icoMat, { opacity: 0,    duration: 0.6 }),
  });
  ScrollTrigger.create({
    trigger: '#contact',
    start: 'top center',
    onEnter: () => gsap.to(ringMat, { opacity: 0.35, duration: 1.5 }),
  });

  /* Resize */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

/* ═══════════════════════════════════════════════════════════
   3. PARTICLE NAME ASSEMBLY
   Samples text pixels from offscreen canvas → Three.js Points
   → GSAP animates scatter → assemble on hero reveal
═══════════════════════════════════════════════════════════ */
let nameParticleSystem = null;

async function buildParticleName() {
  const heroCanvas = document.getElementById('particle-name-canvas');
  const W = heroCanvas.width, H = heroCanvas.height;
  const ctx = heroCanvas.getContext('2d');

  // Wait for Orbitron font
  await document.fonts.load('900 72px Orbitron');

  /* Sample canvas for pixel positions */
  const off = document.createElement('canvas');
  const isSmall = window.innerWidth < 600;
  off.width  = isSmall ? 600 : 900;
  off.height = isSmall ? 140 : 200;
  const octx = off.getContext('2d');
  octx.clearRect(0, 0, off.width, off.height);
  octx.fillStyle = '#ffffff';
  octx.textAlign = 'center';
  octx.textBaseline = 'middle';

  // Two lines
  const fontSize1 = isSmall ? 52 : 80;
  const fontSize2 = isSmall ? 32 : 48;
  octx.font = `900 ${fontSize1}px Orbitron`;
  octx.fillText('SHIVAM', off.width/2, off.height * 0.35);
  octx.font = `400 ${fontSize2}px Orbitron`;
  octx.letterSpacing = '0.3em';
  octx.fillText('GAWADE', off.width/2, off.height * 0.72);

  const imgData = octx.getImageData(0, 0, off.width, off.height);
  const step = isSmall ? 4 : 3;

  const targetX = [], targetY = [], origColors = [];
  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      const a = imgData.data[(y * off.width + x) * 4 + 3];
      if (a > 120) {
        // Normalize to canvas size
        targetX.push((x / off.width)  * W - W/2);
        targetY.push(-(y / off.height) * H + H/2);
        origColors.push(y < off.height * 0.55 ? 0 : 1); // 0=cyan, 1=white
      }
    }
  }

  const count = targetX.length;
  const positions = new Float32Array(count * 3);
  const colors    = new Float32Array(count * 3);
  const tX = new Float32Array(count);
  const tY = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    tX[i] = targetX[i] * 0.01;
    tY[i] = targetY[i] * 0.01;

    // Start: random scatter
    positions[i*3]   = (Math.random() - 0.5) * 14;
    positions[i*3+1] = (Math.random() - 0.5) * 8;
    positions[i*3+2] = (Math.random() - 0.5) * 6;

    if (origColors[i] === 0) {
      colors[i*3]=0; colors[i*3+1]=0.96; colors[i*3+2]=1;
    } else {
      colors[i*3]=0.9; colors[i*3+1]=0.94; colors[i*3+2]=1;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color',    new THREE.BufferAttribute(colors,    3));

  const mat = new THREE.PointsMaterial({
    size: isSmall ? 0.06 : 0.045,
    vertexColors: true,
    transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false, sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, mat);
  points.position.set(0, 0, 2);
  threeScene.add(points);
  nameParticleSystem = { points, geo, mat, count, tX, tY };

  // Hide the 2D canvas (Three.js takes over visually)
  heroCanvas.style.visibility = 'hidden';

  return { points, geo, mat, count, tX, tY };
}

function assembleParticleName(system) {
  const { geo, mat, count, tX, tY } = system;
  const pos = geo.attributes.position;

  gsap.to(mat, { opacity: 1, duration: 0.5 });

  for (let i = 0; i < count; i++) {
    const delay = Math.random() * 1.2;
    gsap.to(pos.array, {
      [i*3]:   tX[i],
      [i*3+1]: tY[i],
      [i*3+2]: 0,
      duration: 1.6 + Math.random() * 0.8,
      delay,
      ease: 'power3.out',
      onUpdate: () => { pos.needsUpdate = true; }
    });
  }
}

/* ═══════════════════════════════════════════════════════════
   4. LENIS SMOOTH SCROLL
═══════════════════════════════════════════════════════════ */
function initLenis() {
  lenis = new Lenis({
    duration: 1.3,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  lenis.on('scroll', () => {
    const scrolled = window.scrollY;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    document.getElementById('scroll-progress').style.width = (scrolled / total * 100) + '%';

    // Nav state
    document.getElementById('nav').classList.toggle('scrolled', scrolled > 60);

    // Pulse nebula on scroll
    if (nebulaPlane) {
      gsap.to(nebulaPlane.material.uniforms.uTime, { value: performance.now() * 0.001, duration: 0 });
    }
  });
}

/* ═══════════════════════════════════════════════════════════
   5. GSAP SCROLL ANIMATIONS
═══════════════════════════════════════════════════════════ */
function initScrollAnimations() {

  /* ─ Chapter labels ─ */
  document.querySelectorAll('.chapter-label').forEach(el => {
    ScrollTrigger.create({
      trigger: el, start: 'top 88%',
      onEnter: () => el.classList.add('visible'),
    });
  });

  /* ─ Narrative lines ─ */
  document.querySelectorAll('.section-narrative, .reveal-text').forEach(el => {
    ScrollTrigger.create({
      trigger: el, start: 'top 85%',
      onEnter: () => el.classList.add('visible'),
    });
  });

  /* ─ Generic reveal ─ */
  document.querySelectorAll('.reveal-para').forEach((el, i) => {
    ScrollTrigger.create({
      trigger: el, start: 'top 88%',
      onEnter: () => {
        gsap.to(el, {
          opacity: 1, y: 0, duration: 0.7, delay: i % 3 * 0.12,
          ease: 'power3.out',
        });
        el.classList.add('visible');
      }
    });
  });

  /* ─ About cards ─ */
  document.querySelectorAll('.acard').forEach((card, i) => {
    ScrollTrigger.create({
      trigger: card, start: 'top 90%',
      onEnter: () => gsap.fromTo(card,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, delay: i * 0.1, ease: 'power3.out' }
      )
    });
  });

  /* ─ Project cards stagger ─ */
  ScrollTrigger.create({
    trigger: '#projects', start: 'top 70%',
    onEnter: () => {
      gsap.fromTo('.proj-card',
        { opacity: 0, y: 50, rotateX: 10 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }
      );
    }
  });

  /* ─ Cert patches stagger ─ */
  ScrollTrigger.create({
    trigger: '#certs', start: 'top 70%',
    onEnter: () => {
      gsap.fromTo('.cert-patch',
        { opacity: 0, scale: 0.85, y: 30 },
        { opacity: 1, scale: 1,    y: 0,  duration: 0.7, stagger: 0.1, ease: 'back.out(1.4)' }
      );
    }
  });

  /* ─ Achievement lines ─ */
  document.querySelectorAll('.ach-line').forEach((line, i) => {
    ScrollTrigger.create({
      trigger: line, start: 'top 88%',
      onEnter: () => {
        setTimeout(() => line.classList.add('visible'), i * 200);
      }
    });
  });

  /* ─ Education gauge & progress ─ */
  ScrollTrigger.create({
    trigger: '#education', start: 'top 65%',
    onEnter: () => {
      // CGPA arc: 8.4 / 10 = 84%, arc total ≈ 173px
      const arcLen = 173;
      const fill = document.querySelector('.cgpa-arc');
      if (fill) {
        gsap.to(fill, {
          duration: 1.8, ease: 'power3.out',
          onUpdate() {
            const p = this.progress();
            const target = arcLen * 0.84;
            const v = p * target;
            fill.setAttribute('stroke-dasharray', `${v} ${arcLen}`);
            document.getElementById('cgpa-display').textContent = (p * 8.4).toFixed(1);
          }
        });
      }
      // Progress bar
      const pb = document.querySelector('.epb-fill');
      if (pb) gsap.to(pb, { width: pb.dataset.width, duration: 1.5, ease: 'power3.out' });
    }
  });

  /* ─ Contact headline ─ */
  ScrollTrigger.create({
    trigger: '#contact', start: 'top 70%',
    onEnter: () => {
      gsap.to(['#ch1','#ch2'], {
        opacity: 1, y: 0, duration: 1, stagger: 0.15, ease: 'power4.out',
      });
    }
  });

  /* ─ Contact buttons stagger ─ */
  ScrollTrigger.create({
    trigger: '.contact-links', start: 'top 80%',
    onEnter: () => {
      gsap.fromTo('.contact-btn',
        { opacity: 0, x: -30 },
        { opacity: 1, x: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' }
      );
    }
  });

  /* ─ Floating tags in about ─ */
  ScrollTrigger.create({
    trigger: '.about-visual', start: 'top 75%',
    onEnter: () => {
      gsap.fromTo('.ftag',
        { opacity: 0, scale: 0.7 },
        { opacity: 1, scale: 1, duration: 0.5, stagger: 0.12, ease: 'back.out(1.6)' }
      );
    }
  });
}

/* ═══════════════════════════════════════════════════════════
   6. CURSOR SYSTEM
═══════════════════════════════════════════════════════════ */
function initCursor() {
  const dot      = document.getElementById('cursor-dot');
  const ring     = document.getElementById('cursor-ring');
  const ctext    = document.getElementById('cursor-text');
  let rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mouse.x  = e.clientX;
    mouse.y  = e.clientY;
    mouse.nx = (e.clientX / window.innerWidth)  * 2 - 1;
    mouse.ny = (e.clientY / window.innerHeight) * 2 - 1;

    dot.style.left = e.clientX + 'px';
    dot.style.top  = e.clientY + 'px';
    ctext.style.left = (e.clientX + 20) + 'px';
    ctext.style.top  = e.clientY + 'px';

    spawnCometParticle(e.clientX, e.clientY);
  });

  // Lagged ring
  function animRing() {
    rx += (mouse.x - rx) * 0.11;
    ry += (mouse.y - ry) * 0.11;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  }
  animRing();

  // Hover states
  document.querySelectorAll('a, button, .proj-card, .cert-patch, .exp-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-hover');
      const label = el.dataset.cursor;
      if (label) { ctext.textContent = label; ctext.style.opacity = '1'; }
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
      ctext.style.opacity = '0';
    });
  });

  document.querySelectorAll('a').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-link'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-link'));
  });

  /* ─ COMET TRAIL ─ */
  const trailContainer = document.getElementById('comet-trail');
  const trail = [];
  const TRAIL_LEN = 18;

  for (let i = 0; i < TRAIL_LEN; i++) {
    const p = document.createElement('div');
    p.className = 'comet-particle';
    p.style.opacity = '0';
    trailContainer.appendChild(p);
    trail.push({ el: p, x: 0, y: 0 });
  }

  let trailHead = 0;
  function spawnCometParticle(x, y) {
    const p = trail[trailHead % TRAIL_LEN];
    p.x = x; p.y = y;
    p.el.style.left  = x + 'px';
    p.el.style.top   = y + 'px';
    p.el.style.opacity = '0.8';
    p.el.style.transform = `translate(-50%,-50%) scale(${1 - (trailHead % TRAIL_LEN) / TRAIL_LEN})`;
    gsap.to(p.el, { opacity: 0, duration: 0.6, ease: 'power2.out' });
    trailHead++;
  }
}

/* ═══════════════════════════════════════════════════════════
   7. EXPERIENCE — HORIZONTAL SCROLL (Drag + Dots)
═══════════════════════════════════════════════════════════ */
function initExperience() {
  const track = document.getElementById('exp-track');
  const dots  = document.querySelectorAll('.edot');
  const cards = document.querySelectorAll('.exp-card');
  let current = 0;
  let isDragging = false, startX = 0, startScroll = 0;

  // ScrollTrigger horizontal pin
  const outer = document.getElementById('exp-outer');
  const totalW = () => track.scrollWidth - outer.clientWidth;

  ScrollTrigger.create({
    trigger: '#experience',
    start: 'top top',
    end: () => '+=' + (totalW() + 100),
    pin: true, pinSpacing: true,
    scrub: 1.2,
    onUpdate: self => {
      const x = -self.progress * totalW();
      track.style.transform = `translateX(${x}px)`;
      const idx = Math.round(self.progress * (cards.length - 1));
      if (idx !== current) {
        current = idx;
        dots.forEach((d,i) => d.classList.toggle('active', i === current));
      }
    }
  });

  // Drag support
  outer.addEventListener('pointerdown', e => {
    isDragging = true; startX = e.clientX;
    startScroll = parseFloat(track.style.transform.replace('translateX(','') || 0);
    outer.setPointerCapture(e.pointerId);
    document.body.classList.add('cursor-drag');
  });
  outer.addEventListener('pointermove', e => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const newX = Math.max(-totalW(), Math.min(0, startScroll + dx));
    track.style.transform = `translateX(${newX}px)`;
  });
  outer.addEventListener('pointerup', () => {
    isDragging = false;
    document.body.classList.remove('cursor-drag');
  });

  // Dot click
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      const x = -(i / (cards.length - 1)) * totalW();
      gsap.to(track, { x, duration: 0.6, ease: 'power3.out' });
      dots.forEach((d,j) => d.classList.toggle('active', j===i));
      current = i;
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   8. PROJECT CARD 3D TILT
═══════════════════════════════════════════════════════════ */
function initCardTilt() {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const rx = ((e.clientY - cy) / rect.height) * -18;
      const ry = ((e.clientX - cx) / rect.width)  *  18;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) scale(1)';
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   9. SKILLS CONSTELLATION CANVAS
   Stars = individual skills, colored by category
   Lines = constellation connections between related skills
═══════════════════════════════════════════════════════════ */
function initConstellation() {
  const canvas  = document.getElementById('constellation-canvas');
  const section = document.getElementById('skills');
  const tooltip = document.getElementById('skill-tooltip');
  const ctx     = canvas.getContext('2d');

  /* ─── SKILL DATA ─── */
  /*
    ASSET PLACEHOLDER: Skill positions
    Stars are placed manually in normalized coords (0..1).
    To reposition: change x,y values below (0 = left/top, 1 = right/bottom).
  */
  const SKILLS = [
    // Cybersecurity (cyan)
    { name:'API Security',        cat:'cyber', x:.15, y:.25, size:7  },
    { name:'OWASP Top 10',        cat:'cyber', x:.22, y:.38, size:5.5},
    { name:'OAuth 2.0 / JWT',     cat:'cyber', x:.12, y:.48, size:5  },
    { name:'Vulnerability Assess',cat:'cyber', x:.25, y:.55, size:5  },
    { name:'Web App Security',    cat:'cyber', x:.18, y:.65, size:5.5},
    { name:'Ethical Hacking',     cat:'cyber', x:.08, y:.38, size:6  },
    // AI & Data (green)
    { name:'Generative AI',       cat:'ai',    x:.42, y:.18, size:7  },
    { name:'Prompt Engineering',  cat:'ai',    x:.50, y:.30, size:6  },
    { name:'ChatGPT / Gemini',    cat:'ai',    x:.38, y:.38, size:5  },
    { name:'AI Development',      cat:'ai',    x:.48, y:.46, size:5.5},
    { name:'Data Analytics',      cat:'ai',    x:.42, y:.58, size:6  },
    { name:'Tableau',             cat:'ai',    x:.55, y:.65, size:5  },
    { name:'NLP',                 cat:'ai',    x:.35, y:.52, size:5  },
    // Development (purple)
    { name:'Python',              cat:'dev',   x:.72, y:.20, size:7  },
    { name:'JavaScript',          cat:'dev',   x:.80, y:.30, size:6.5},
    { name:'PHP / MySQL',         cat:'dev',   x:.68, y:.38, size:5  },
    { name:'HTML5 / CSS3',        cat:'dev',   x:.76, y:.48, size:5.5},
    { name:'C / C++',             cat:'dev',   x:.85, y:.55, size:5  },
    { name:'Git / GitHub',        cat:'dev',   x:.72, y:.62, size:6  },
    // Electronics (orange)
    { name:'Arduino',             cat:'elec',  x:.30, y:.75, size:6  },
    { name:'Analog Circuits',     cat:'elec',  x:.18, y:.80, size:5  },
    { name:'KiCAD / PCB',         cat:'elec',  x:.38, y:.85, size:5  },
    { name:'Signal Processing',   cat:'elec',  x:.25, y:.90, size:4.5},
    // Tools & Leadership (pink)
    { name:'Community Building',  cat:'lead',  x:.62, y:.78, size:7  },
    { name:'Figma / UI-UX',       cat:'lead',  x:.72, y:.85, size:5.5},
    { name:'VS Code',             cat:'lead',  x:.55, y:.88, size:5  },
    { name:'Strategic Thinking',  cat:'lead',  x:.82, y:.75, size:5.5},
  ];

  const CATEGORY_COLORS = {
    cyber: { r:0,   g:245, b:255 },
    ai:    { r:57,  g:255, b:20  },
    dev:   { r:123, g:47,  b:255 },
    elec:  { r:255, g:107, b:53  },
    lead:  { r:255, g:59,  b:139 },
  };

  /* Constellation connections (index pairs) */
  const CONNECTIONS = [
    [0,1],[1,2],[2,3],[3,4],[4,5],[0,5],[1,3], // cyber cluster
    [6,7],[7,8],[8,9],[9,10],[10,11],[6,12],[9,12], // ai cluster
    [13,14],[14,15],[15,16],[16,17],[17,18],[13,15], // dev cluster
    [19,20],[20,21],[21,22], // elec cluster
    [23,24],[24,25],[23,26], // lead cluster
    // Cross-connections (storytelling links)
    [6,13],[9,16],[10,18],[0,13],[4,7],
  ];

  function resize() {
    canvas.width  = section.offsetWidth;
    canvas.height = section.offsetHeight;
  }
  resize();
  window.addEventListener('resize', () => { resize(); drawAll(); });

  let hovered = null;
  let revealed = false;
  let revealProgress = 0; // 0..1 for staggered entry
  const starReveal = SKILLS.map(() => 0); // per-star progress

  function getPos(s) {
    return {
      x: s.x * canvas.width,
      y: s.y * canvas.height,
    };
  }

  function col(cat, a=1) {
    const c = CATEGORY_COLORS[cat];
    return `rgba(${c.r},${c.g},${c.b},${a})`;
  }

  function drawAll() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background constellation grid
    ctx.strokeStyle = 'rgba(232,240,254,0.025)';
    ctx.lineWidth = 0.5;
    for (let x=0; x<canvas.width; x+=60) {
      ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); ctx.stroke();
    }
    for (let y=0; y<canvas.height; y+=60) {
      ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvas.width,y); ctx.stroke();
    }

    // Draw connections
    CONNECTIONS.forEach(([ai, bi]) => {
      const a = SKILLS[ai], b = SKILLS[bi];
      const pa = getPos(a), pb = getPos(b);
      const revA = starReveal[ai], revB = starReveal[bi];
      const p = Math.min(revA, revB);
      if (p <= 0) return;

      const grad = ctx.createLinearGradient(pa.x, pa.y, pb.x, pb.y);
      grad.addColorStop(0, col(a.cat, 0.25 * p));
      grad.addColorStop(1, col(b.cat, 0.25 * p));
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    });

    // Draw stars
    SKILLS.forEach((s, i) => {
      const p = getPos(s);
      const rev = starReveal[i];
      if (rev <= 0) return;
      const isHov = hovered === i;
      const r = s.size * rev * (isHov ? 1.6 : 1);

      // Outer glow
      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
      gradient.addColorStop(0, col(s.cat, 0.5 * rev));
      gradient.addColorStop(1, col(s.cat, 0));
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 4, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Core star
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = col(s.cat, rev);
      ctx.shadowColor = col(s.cat);
      ctx.shadowBlur = isHov ? 20 : 10;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Label on hover
      if (isHov && rev > 0.5) {
        ctx.font = '600 13px Rajdhani';
        ctx.fillStyle = col(s.cat, 0.95);
        ctx.textAlign = 'center';
        ctx.fillText(s.name, p.x, p.y - r - 10);
      }
    });
  }

  // Animate reveal on scroll entry
  function startReveal() {
    if (revealed) return;
    revealed = true;
    SKILLS.forEach((s, i) => {
      gsap.to(starReveal, {
        [i]: 1,
        duration: 0.8,
        delay: i * 0.045,
        ease: 'back.out(1.5)',
        onUpdate: drawAll,
      });
    });
  }

  ScrollTrigger.create({
    trigger: '#skills', start: 'top 60%',
    onEnter: startReveal,
  });

  // Hover detection
  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let found = null;
    SKILLS.forEach((s, i) => {
      const p = getPos(s);
      const dist = Math.hypot(mx - p.x, my - p.y);
      if (dist < s.size * 2.5 + 6) found = i;
    });
    hovered = found;

    if (found !== null) {
      tooltip.textContent = SKILLS[found].name;
      tooltip.style.left  = (e.clientX + 16) + 'px';
      tooltip.style.top   = (e.clientY - 10) + 'px';
      tooltip.classList.add('visible');
      canvas.style.cursor = 'none';
    } else {
      tooltip.classList.remove('visible');
    }
    drawAll();
  });
  canvas.addEventListener('mouseleave', () => {
    hovered = null;
    tooltip.classList.remove('visible');
    drawAll();
  });

  // Continuous twinkle
  let twinkleTime = 0;
  function twinkle() {
    twinkleTime += 0.016;
    if (revealed) {
      SKILLS.forEach((s, i) => {
        if (starReveal[i] > 0.9 && hovered !== i) {
          // tiny pulse via shadow in redraw
        }
      });
      drawAll();
    }
    requestAnimationFrame(twinkle);
  }
  twinkle();
}

/* ═══════════════════════════════════════════════════════════
   10. RADAR CANVAS (Achievements background)
═══════════════════════════════════════════════════════════ */
function initRadar() {
  const canvas  = document.getElementById('radar-canvas');
  const section = document.getElementById('achievements');
  const ctx     = canvas.getContext('2d');
  let angle = 0;

  function resize() {
    canvas.width  = section.offsetWidth;
    canvas.height = section.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function drawRadar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width * 0.75, cy = canvas.height * 0.5;
    const R = Math.min(canvas.width, canvas.height) * 0.38;

    // Concentric rings
    for (let r = R * 0.25; r <= R; r += R * 0.25) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(57,255,20,0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // Cross hairs
    ctx.strokeStyle = 'rgba(57,255,20,0.08)';
    ctx.beginPath(); ctx.moveTo(cx-R, cy); ctx.lineTo(cx+R, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy-R); ctx.lineTo(cx, cy+R); ctx.stroke();

    // Sweep gradient
    const sweep = ctx.createConicalGradient
      ? ctx.createConicalGradient(cx, cy, angle)
      : null;

    // Fallback: manual arc sweep
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    grad.addColorStop(0,   'rgba(57,255,20,0.25)');
    grad.addColorStop(0.6, 'rgba(57,255,20,0.05)');
    grad.addColorStop(1,   'rgba(57,255,20,0)');

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R, 0, Math.PI * 0.5);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    // Sweep line
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(R, 0);
    ctx.strokeStyle = 'rgba(57,255,20,0.7)';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.restore();

    angle += 0.012;
    requestAnimationFrame(drawRadar);
  }
  drawRadar();
}

/* ═══════════════════════════════════════════════════════════
   11. BLACK HOLE CANVAS (Contact)
═══════════════════════════════════════════════════════════ */
function initBlackHole() {
  const canvas  = document.getElementById('blackhole-canvas');
  const section = document.getElementById('contact');
  const ctx     = canvas.getContext('2d');
  let t = 0;

  function resize() {
    canvas.width  = section.offsetWidth;
    canvas.height = section.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.5;
    const R = Math.min(canvas.width, canvas.height) * 0.28;

    // Accretion disk rings
    for (let i = 6; i > 0; i--) {
      const r = R * (0.5 + i * 0.12);
      const a = 0.04 * i + 0.02 * Math.sin(t * 0.4 + i);
      const grad = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r);
      grad.addColorStop(0,   `rgba(0,245,255,${a})`);
      grad.addColorStop(0.4, `rgba(123,47,255,${a * 0.6})`);
      grad.addColorStop(1,   `rgba(255,107,53,0)`);
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.28, Math.PI * 0.15 + t * 0.015, 0, Math.PI * 2);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3 + i;
      ctx.stroke();
    }

    // Core void
    const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.45);
    coreGrad.addColorStop(0,   'rgba(2,4,9,1)');
    coreGrad.addColorStop(0.6, 'rgba(2,4,9,0.95)');
    coreGrad.addColorStop(1,   'rgba(2,4,9,0)');
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = coreGrad;
    ctx.fill();

    // Particle debris orbiting
    for (let i = 0; i < 60; i++) {
      const orbit = R * (0.55 + (i % 5) * 0.18);
      const speed = 0.008 + (i % 3) * 0.004;
      const angle = (i / 60) * Math.PI * 2 + t * speed;
      const px = cx + Math.cos(angle) * orbit * (1 + 0.1 * Math.sin(t + i));
      const py = cy + Math.sin(angle) * orbit * 0.28 * (1 + 0.1 * Math.cos(t + i));
      const a = 0.4 + 0.3 * Math.sin(t * 2 + i);
      ctx.beginPath();
      ctx.arc(px, py, 1.2 + Math.random() * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? `rgba(0,245,255,${a})` : `rgba(57,255,20,${a * 0.7})`;
      ctx.shadowColor = i % 2 === 0 ? '#00f5ff' : '#39ff14';
      ctx.shadowBlur = 4;
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    t += 0.025;
    requestAnimationFrame(draw);
  }

  // Start when in view
  ScrollTrigger.create({
    trigger: '#contact', start: 'top 80%',
    onEnter: draw,
  });
}

/* ═══════════════════════════════════════════════════════════
   12. MAGNETIC BUTTONS
   Buttons physically follow the cursor within proximity
═══════════════════════════════════════════════════════════ */
function initMagnetic() {
  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', e => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) * 0.35;
      const dy = (e.clientY - cy) * 0.35;
      gsap.to(el, { x: dx, y: dy, duration: 0.4, ease: 'power2.out' });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.4)' });
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   13. SIGNAL BUTTON BURST (Contact CTA)
═══════════════════════════════════════════════════════════ */
function initSignalBtn() {
  const btn = document.getElementById('signal-btn');
  if (!btn) return;
  btn.addEventListener('click', e => {
    for (let i = 0; i < 12; i++) {
      const burst = document.createElement('div');
      burst.style.cssText = `
        position:fixed; width:6px; height:6px; border-radius:50%;
        background:${i%2===0?'#00f5ff':'#39ff14'};
        left:${e.clientX}px; top:${e.clientY}px;
        pointer-events:none; z-index:9999;
        box-shadow: 0 0 8px currentColor;
        transform:translate(-50%,-50%);
      `;
      document.body.appendChild(burst);
      const angle = (i / 12) * Math.PI * 2;
      const dist  = 60 + Math.random() * 60;
      gsap.to(burst, {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        opacity: 0, scale: 0,
        duration: 0.8,
        ease: 'power3.out',
        onComplete: () => burst.remove(),
      });
    }
  });
}

/* ═══════════════════════════════════════════════════════════
   14. COUNTER ANIMATIONS (hero stats)
═══════════════════════════════════════════════════════════ */
function animateCounters() {
  document.querySelectorAll('.hstat-num').forEach(el => {
    const target = parseInt(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    let cur = 0;
    const step = Math.ceil(target / 45);
    const iv = setInterval(() => {
      cur = Math.min(cur + step, target);
      el.textContent = cur + suffix;
      if (cur >= target) clearInterval(iv);
    }, 35);
  });
}

/* ═══════════════════════════════════════════════════════════
   15. SMOOTH NAV LINKS (override Lenis for anchor clicks)
═══════════════════════════════════════════════════════════ */
function initNavLinks() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute('href'));
      if (target && lenis) lenis.scrollTo(target, { offset: -80, duration: 1.4 });

      // Close mobile menu
      document.getElementById('mobile-menu').classList.remove('open');
      document.getElementById('burger').classList.remove('open');
    });
  });

  // Burger
  const burger = document.getElementById('burger');
  const mMenu  = document.getElementById('mobile-menu');
  burger?.addEventListener('click', () => {
    burger.classList.toggle('open');
    mMenu.classList.toggle('open');
  });
}

/* ═══════════════════════════════════════════════════════════
   HERO SEQUENCE (called after loader exits)
═══════════════════════════════════════════════════════════ */
async function startHeroSequence() {
  // Init everything that doesn't need loader to be done
  initLenis();
  initScrollAnimations();
  initCursor();
  initExperience();
  initCardTilt();
  initConstellation();
  initRadar();
  initBlackHole();
  initMagnetic();
  initSignalBtn();
  initNavLinks();

  // Build particle name (async, font needs loading)
  const system = await buildParticleName();

  // Hero entrance timeline
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.to('#hero-narrative', { opacity: 1, y: 0, duration: 0.7 })
    .to('#hero-subtitle',  { opacity: 1, duration: 0.5 }, '-=0.3')
    .to('#hero-stats',     { opacity: 1, y: 0, duration: 0.6 }, '-=0.2')
    .to('#hero-cta',       { opacity: 1, y: 0, duration: 0.6 }, '-=0.2')
    .to('#hero-location',  { opacity: 1, duration: 0.5 }, '-=0.2')
    .to('#scroll-hint',    { opacity: 1, duration: 0.5 }, '-=0.1');

  // Assemble particle name with slight delay for drama
  setTimeout(() => assembleParticleName(system), 400);

  // Counter animation
  setTimeout(animateCounters, 1000);

  // Typing effect for subtitle
  typeSubtitle('Engineer · Builder · Hacker · Founder');
}

/* ═══════════════════════════════════════════════════════════
   TYPING EFFECT
═══════════════════════════════════════════════════════════ */
function typeSubtitle(text) {
  const el = document.querySelector('.typing-text');
  if (!el) return;
  let i = 0;
  const iv = setInterval(() => {
    el.textContent = text.slice(0, i);
    i++;
    if (i > text.length) clearInterval(iv);
  }, 55);
}

/* ═══════════════════════════════════════════════════════════
   GLOBAL MOUSE TRACKER
═══════════════════════════════════════════════════════════ */
document.addEventListener('mousemove', e => {
  mouse.x  = e.clientX;
  mouse.y  = e.clientY;
  mouse.nx = (e.clientX / window.innerWidth)  * 2 - 1;
  mouse.ny = (e.clientY / window.innerHeight) * 2 - 1;
});
