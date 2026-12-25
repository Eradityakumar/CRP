import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Interactive Three.js liquid-metal champagne sculpture contained inside its own
 * responsive hero grid slot (never absolutely layered over text):
 * - Desktop (>= 1024px): Full-detail studio-reflected TorusKnot, dual rings & particles + cursor light sweep
 * - Tablet (768–1023px) & Mobile (< 768px): Stacked cleanly below CTAs, reduced geometry & particle count,
 *   touch pointer jitter disabled, crisp framing constrained strictly to container dimensions.
 */
export function HeroScene3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowHardware = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;

    if (prefersReduced || lowHardware) {
      setFallbackMode(true);
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      setFallbackMode(true);
      return;
    }

    const isMobileInit = window.innerWidth < 768;
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    const width = container.clientWidth || 320;
    const height = container.clientHeight || 280;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileInit ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.15;

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0, isMobileInit ? 11.2 : 12.2);

    // Polished Silver Studio & Azure-Blue Reflections Lighting
    const ambientLight = new THREE.AmbientLight('#9DD8FF', 1.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#F0F9FF', 3.05);
    keyLight.position.set(8, 10, 9);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#279AF1', 4.2, 38);
    rimLight.position.set(-6, -4, 6);
    scene.add(rimLight);

    const sapphireBounce = new THREE.PointLight('#0068BE', 2.8, 28);
    sapphireBounce.position.set(4, -5, 7);
    scene.add(sapphireBounce);

    // Scientific Sky-Blue & Bright-Azure Particle Lattice (reduced density on mobile for 60fps efficiency)
    const particleCount = isMobileInit ? 64 : 165;
    const positions = new Float32Array(particleCount * 3);
    const baseY = new Float32Array(particleCount);
    const colors = new Float32Array(particleCount * 3);
    const cPlatinum = new THREE.Color('#9DD8FF');
    const cElectric = new THREE.Color('#279AF1');
    const cRoyal = new THREE.Color('#0068BE');

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      const yVal = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = yVal;
      baseY[i] = yVal;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 7;
      const roll = Math.random();
      const mix =
        roll < 0.45
          ? cPlatinum.clone().lerp(cElectric, Math.random() * 0.5)
          : cElectric.clone().lerp(cRoyal, Math.random() * 0.6);
      colors[i * 3] = mix.r;
      colors[i * 3 + 1] = mix.g;
      colors[i * 3 + 2] = mix.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    particleGeo.setAttribute('position', posAttr);
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: isMobileInit ? 0.065 : 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.76,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Polished Silver Sculpture with Azure-Blue Reflections
    const coreGroup = new THREE.Group();

    const tubularSegments = isMobileInit ? 76 : 132;
    const radialSegments = isMobileInit ? 14 : 24;
    const icoGeo = new THREE.TorusKnotGeometry(1.62, 0.36, tubularSegments, radialSegments, 2, 3);
    const icoPosAttr = icoGeo.attributes.position;
    const baseIcoPos = Float32Array.from(icoPosAttr.array as Float32Array);

    const icoMat = new THREE.MeshPhysicalMaterial({
      color: '#DCE7F2',
      emissive: '#073B70',
      emissiveIntensity: 0.24,
      metalness: 0.94,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 1.0,
      envMapIntensity: 1.48,
      iridescence: 0.28,
      iridescenceIOR: 1.38,
      transparent: true,
      opacity: 0.97,
    });
    const icoMesh = new THREE.Mesh(icoGeo, icoMat);
    coreGroup.add(icoMesh);

    const octGeo = new THREE.OctahedronGeometry(2.4, 1);
    const octMat = new THREE.MeshBasicMaterial({
      color: '#279AF1',
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const octMesh = new THREE.Mesh(octGeo, octMat);
    coreGroup.add(octMesh);

    const ringGeo = new THREE.TorusGeometry(3.25, 0.032, 10, isMobileInit ? 56 : 96);
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#279AF1',
      metalness: 0.88,
      roughness: 0.2,
      transparent: true,
      opacity: 0.86,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2.6;
    coreGroup.add(ringMesh);

    const ring2Geo = new THREE.TorusGeometry(3.85, 0.02, 10, isMobileInit ? 52 : 96);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: '#9DD8FF',
      metalness: 0.9,
      roughness: 0.22,
      transparent: true,
      opacity: 0.66,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2Mesh.rotation.y = Math.PI / 3;
    ring2Mesh.rotation.x = -Math.PI / 3.2;
    coreGroup.add(ring2Mesh);

    scene.add(coreGroup);

    // Desktop-only subtle cursor parallax (disabled on touch devices)
    let mouseX = 0;
    let mouseY = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (isTouch || e.pointerType === 'touch' || window.innerWidth < 1024) return;
      mouseX = (e.clientX / window.innerWidth - 0.5) * 1.1;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.8;
    };
    if (!isTouch) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const syncViewportSize = () => {
      if (!container || !renderer) return;
      const w = Math.max(160, container.clientWidth);
      const h = Math.max(160, container.clientHeight);
      const isNarrow = window.innerWidth < 768;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isNarrow ? 1.5 : 2));
      camera.aspect = w / h;
      // Fit sculpture cleanly regardless of container aspect ratio (320px phone -> 1440px desktop)
      const aspectPad = w / h < 1.15 ? 12.6 : 11.4;
      camera.position.z = isNarrow ? aspectPad : 11.6;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncViewportSize) : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', syncViewportSize);

    // Pause WebGL RAF when off-screen or tab is hidden
    let isRunning = true;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!isRunning || !renderer) return;
      const t = clock.getElapsedTime();
      const vw = window.innerWidth;
      const isDesktop = vw >= 1024;
      const isMobile = vw < 768;

      // Liquid-metal vertex wave (skip per-frame normal rebuild on mobile for thermal & 60fps headroom)
      if (!isMobile) {
        const icoArr = icoPosAttr.array as Float32Array;
        for (let i = 0; i < icoArr.length; i += 3) {
          const bx = baseIcoPos[i];
          const by = baseIcoPos[i + 1];
          const bz = baseIcoPos[i + 2];
          const wave =
            Math.sin(bx * 1.8 + t * 1.45) * Math.cos(by * 1.9 - t * 1.15) * 0.052 +
            Math.sin((bx + bz) * 2.4 + t * 1.9) * 0.022;
          const scaleWave = 1 + wave;
          icoArr[i] = bx * scaleWave;
          icoArr[i + 1] = by * scaleWave;
          icoArr[i + 2] = bz * scaleWave;
        }
        icoPosAttr.needsUpdate = true;
        icoGeo.computeVertexNormals();
      }

      const heroScroll = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight || 800)));
      const baseScale = isDesktop ? 1.0 : isMobile ? 0.78 : 0.88;

      icoMesh.rotation.y = t * 0.18 + (isDesktop ? mouseX * 0.28 : 0) + heroScroll * 0.45;
      icoMesh.rotation.x = t * 0.09 - (isDesktop ? mouseY * 0.22 : 0);
      icoMesh.rotation.z = isDesktop ? heroScroll * 0.65 : 0;
      octMesh.rotation.y = -t * 0.11;
      ringMesh.rotation.z = t * 0.14;
      ring2Mesh.rotation.z = -t * 0.095;

      // Stay centered in its grid container so sculpture never bleeds into sibling copy
      coreGroup.position.x = isDesktop ? mouseX * 0.24 : 0;
      coreGroup.position.y = Math.sin(t * 0.75) * 0.18 - (isDesktop ? mouseY * 0.2 : 0);
      coreGroup.position.z = isDesktop ? -heroScroll * 3.0 : 0;
      coreGroup.scale.setScalar(baseScale - (isDesktop ? heroScroll * 0.16 : 0));

      particles.rotation.y = t * 0.02;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        arr[i * 3 + 1] = baseY[i] + Math.sin(t * 0.65 + arr[i * 3] * 0.35) * 0.16;
      }
      posAttr.needsUpdate = true;

      if (isDesktop) {
        camera.position.x += (mouseX * 0.75 - camera.position.x) * 0.04;
        camera.position.y += (-mouseY * 0.65 - camera.position.y) * 0.04;
        keyLight.position.x += (6 + mouseX * 7 - keyLight.position.x) * 0.07;
        keyLight.position.y += (8 - mouseY * 6 - keyLight.position.y) * 0.07;
        rimLight.position.x += (-6 - mouseX * 5 - rimLight.position.x) * 0.06;
        sapphireBounce.position.x += (4 + mouseX * 4 - sapphireBounce.position.x) * 0.05;
      }
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (!isRunning) {
        isRunning = true;
        clock.start();
        rafId = requestAnimationFrame(animate);
      }
    };

    const stopLoop = () => {
      isRunning = false;
      cancelAnimationFrame(rafId);
      clock.stop();
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onContentVisibility = (e: Event) => {
      const skipped = (e as unknown as { skipped?: boolean }).skipped;
      if (skipped) stopLoop();
      else startLoop();
    };
    container.addEventListener('contentvisibilityautostatechange', onContentVisibility);

    let observer: IntersectionObserver | null = null;
    if (!('contentVisibility' in document.documentElement.style)) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) startLoop();
          else stopLoop();
        },
        { rootMargin: '150px' }
      );
      observer.observe(container);
    }

    rafId = requestAnimationFrame(animate);

    return () => {
      stopLoop();
      if (!isTouch) {
        window.removeEventListener('pointermove', onPointerMove);
      }
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncViewportSize);
      document.removeEventListener('visibilitychange', onVisibility);
      container.removeEventListener('contentvisibilityautostatechange', onContentVisibility);
      observer?.disconnect();
      particleGeo.dispose();
      particleMat.dispose();
      icoGeo.dispose();
      icoMat.dispose();
      octGeo.dispose();
      octMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      envRT.dispose();
      roomEnv.dispose();
      pmremGenerator.dispose();
      renderer?.dispose();
    };
  }, []);

  if (fallbackMode) {
    return (
      <div className="pointer-events-none relative flex h-full w-full items-center justify-center overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 400 320" className="h-full max-h-[360px] w-full max-w-[420px] opacity-80">
          <defs>
            <radialGradient id="crpf-fallback-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#279AF1" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#0068BE" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#073B70" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="320" fill="url(#crpf-fallback-glow)" />
          <circle cx="200" cy="160" r="108" fill="none" stroke="#279AF1" strokeOpacity="0.6" strokeDasharray="6 6" />
          <circle cx="200" cy="160" r="74" fill="none" stroke="#9DD8FF" strokeOpacity="0.55" />
          <polygon points="200,82 270,210 130,210" fill="none" stroke="#0068BE" strokeOpacity="0.58" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="crpf-heavy-canvas pointer-events-none relative h-full w-full max-w-full overflow-hidden"
      aria-hidden="true"
    />
  );
}
