import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Interactive Three.js WebGL particle network and rotating geometric research lattice.
 * Pauses animation when off-screen (contentvisibilityautostatechange / IntersectionObserver)
 * and provides a static geometric constellation fallback on reduced-motion or low-end devices.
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

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 0, 14);

    // Warm Architectural Lighting for Champagne-Metallic Sculptures
    const ambientLight = new THREE.AmbientLight('#DECDB9', 1.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#FAF6EF', 2.8);
    keyLight.position.set(8, 10, 9);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#C5A572', 3.8, 36);
    rimLight.position.set(-6, -4, 6);
    scene.add(rimLight);

    const warmBounce = new THREE.PointLight('#DECDB9', 2.2, 26);
    warmBounce.position.set(4, -5, 7);
    scene.add(warmBounce);

    // Champagne & Metallic Gold Floating Dust Motes
    const particleCount = 190;
    const positions = new Float32Array(particleCount * 3);
    const baseY = new Float32Array(particleCount);
    const colors = new Float32Array(particleCount * 3);
    const cChampagne = new THREE.Color('#DECDB9');
    const cGold = new THREE.Color('#C5A572');
    const cBronze = new THREE.Color('#A78B71');

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      const yVal = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = yVal;
      baseY[i] = yVal;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      const roll = Math.random();
      const mix =
        roll < 0.45
          ? cChampagne.clone().lerp(cGold, Math.random() * 0.5)
          : cGold.clone().lerp(cBronze, Math.random() * 0.6);
      colors[i * 3] = mix.r;
      colors[i * 3 + 1] = mix.g;
      colors[i * 3 + 2] = mix.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    particleGeo.setAttribute('position', posAttr);
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Interactive 3D Liquid-Metal Champagne Architectural Sculpture
    const coreGroup = new THREE.Group();
    coreGroup.position.set(3.4, 0.15, 0);

    const icoGeo = new THREE.TorusKnotGeometry(1.75, 0.39, 136, 24, 2, 3);
    const icoPosAttr = icoGeo.attributes.position;
    const baseIcoPos = Float32Array.from(icoPosAttr.array as Float32Array);

    const icoMat = new THREE.MeshPhysicalMaterial({
      color: '#DECDB9',
      emissive: '#352216',
      emissiveIntensity: 0.18,
      metalness: 0.94,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      reflectivity: 1.0,
      iridescence: 0.28,
      iridescenceIOR: 1.35,
      transparent: true,
      opacity: 0.94,
    });
    const icoMesh = new THREE.Mesh(icoGeo, icoMat);
    coreGroup.add(icoMesh);

    const octGeo = new THREE.OctahedronGeometry(2.6, 1);
    const octMat = new THREE.MeshBasicMaterial({
      color: '#C5A572',
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const octMesh = new THREE.Mesh(octGeo, octMat);
    coreGroup.add(octMesh);

    const ringGeo = new THREE.TorusGeometry(3.6, 0.032, 12, 96);
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#C5A572',
      metalness: 0.88,
      roughness: 0.28,
      transparent: true,
      opacity: 0.75,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2.6;
    coreGroup.add(ringMesh);

    const ring2Geo = new THREE.TorusGeometry(4.25, 0.02, 10, 96);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: '#A78B71',
      metalness: 0.85,
      roughness: 0.35,
      transparent: true,
      opacity: 0.55,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2Mesh.rotation.y = Math.PI / 3;
    ring2Mesh.rotation.x = -Math.PI / 3.2;
    coreGroup.add(ring2Mesh);

    scene.add(coreGroup);

    // Subtle Mouse Parallax
    let mouseX = 0;
    let mouseY = 0;
    const onPointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 1.4;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 1.0;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Pause WebGL RAF when off-screen or tab is hidden (efficient-background-processing)
    let isRunning = true;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!isRunning || !renderer) return;
      const t = clock.getElapsedTime();

      // Organic liquid-metal vertex ripple along the brushed champagne surface
      const icoArr = icoPosAttr.array as Float32Array;
      for (let i = 0; i < icoArr.length; i += 3) {
        const bx = baseIcoPos[i];
        const by = baseIcoPos[i + 1];
        const bz = baseIcoPos[i + 2];
        const wave =
          Math.sin(bx * 1.8 + t * 1.45) * Math.cos(by * 1.9 - t * 1.15) * 0.055 +
          Math.sin((bx + bz) * 2.4 + t * 1.9) * 0.025;
        const scaleWave = 1 + wave;
        icoArr[i] = bx * scaleWave;
        icoArr[i + 1] = by * scaleWave;
        icoArr[i + 2] = bz * scaleWave;
      }
      icoPosAttr.needsUpdate = true;
      icoGeo.computeVertexNormals();

      icoMesh.rotation.y = t * 0.15 + mouseX * 0.28;
      icoMesh.rotation.x = t * 0.08 - mouseY * 0.22;
      octMesh.rotation.y = -t * 0.11;
      ringMesh.rotation.z = t * 0.13;
      ring2Mesh.rotation.z = -t * 0.095;
      coreGroup.position.x += (3.4 + mouseX * 0.35 - coreGroup.position.x) * 0.05;
      coreGroup.position.y = 0.15 + Math.sin(t * 0.65) * 0.22 - mouseY * 0.25;
      particles.rotation.y = t * 0.018;

      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        arr[i * 3 + 1] = baseY[i] + Math.sin(t * 0.65 + arr[i * 3] * 0.35) * 0.18;
      }
      posAttr.needsUpdate = true;

      camera.position.x += (mouseX - camera.position.x) * 0.04;
      camera.position.y += (-mouseY - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      // Cursor-responsive liquid-champagne metallic reflection sweep
      keyLight.position.x += (6 + mouseX * 8 - keyLight.position.x) * 0.07;
      keyLight.position.y += (8 - mouseY * 7 - keyLight.position.y) * 0.07;
      rimLight.position.x += (-6 - mouseX * 6 - rimLight.position.x) * 0.06;
      warmBounce.position.x += (4 + mouseX * 5 - warmBounce.position.x) * 0.05;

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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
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
      renderer?.dispose();
    };
  }, []);

  if (fallbackMode) {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 800 600" className="h-full w-full opacity-50">
          <defs>
            <radialGradient id="crpf-fallback-glow" cx="70%" cy="45%" r="45%">
              <stop offset="0%" stopColor="#C5A572" stopOpacity="0.35" />
              <stop offset="55%" stopColor="#604536" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#241C18" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="800" height="600" fill="url(#crpf-fallback-glow)" />
          <circle cx="560" cy="270" r="145" fill="none" stroke="#C5A572" strokeOpacity="0.45" strokeDasharray="6 6" />
          <circle cx="560" cy="270" r="98" fill="none" stroke="#DECDB9" strokeOpacity="0.4" />
          <polygon points="560,150 665,330 455,330" fill="none" stroke="#A78B71" strokeOpacity="0.38" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="crpf-heavy-canvas pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
