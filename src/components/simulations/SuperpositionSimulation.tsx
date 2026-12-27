import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimpleOrbit } from '../../utils/threeOrbit';
import { Language } from '../../types/physics';
import { soundEngine } from '../../audio/soundEffects';
import { createPureTextSprite } from '../../utils/threeLabel';

interface SuperpositionSimProps {
  isPlaying: boolean;
  simSpeed: number;
  lang: Language;
  showVectors: boolean;
}

export const SuperpositionSimulation: React.FC<SuperpositionSimProps> = ({
  isPlaying,
  simSpeed,
  showVectors,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'constructive' | 'destructive' | 'asymmetric'>('constructive');
  const [pulseAmp1] = useState(1.2);
  const [pulseAmp2] = useState(1.2);

  const modeRef = useRef(mode);
  const timeRef = useRef(0);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const resetCollision = () => {
    timeRef.current = 0;
    soundEngine.playPulse();
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene & Environment
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);
    scene.fog = new THREE.Fog(0xf8fafc, 14, 32);

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    const orbit = new SimpleOrbit(
      camera,
      container,
      new THREE.Vector3(5, 0.4, 0),
      13,
      0.08,
      Math.PI / 2.7
    );

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // 3. Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.85);
    scene.add(hemiLight);

    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(6, 12, 8);
    sun.castShadow = true;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0x4f46e5, 0.35);
    fill.position.set(-6, 4, -4);
    scene.add(fill);

    // 4. Lab Bench
    const ropeLength = 10;
    const benchGroup = new THREE.Group();
    const benchTop = new THREE.Mesh(
      new THREE.BoxGeometry(ropeLength + 2.4, 0.25, 3.2),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.1 })
    );
    benchTop.position.set(ropeLength / 2, -1.5, 0);
    benchTop.receiveShadow = true;
    benchGroup.add(benchTop);

    const grid = new THREE.GridHelper(ropeLength + 2, 24, 0x94a3b8, 0xcbd5e1);
    grid.position.set(ropeLength / 2, -1.36, 0);
    benchGroup.add(grid);
    scene.add(benchGroup);

    const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85 });
    const postGeo = new THREE.CylinderGeometry(0.09, 0.12, 1.8, 24);

    const postL = new THREE.Mesh(postGeo, postMat);
    postL.position.set(0, -0.6, 0);
    scene.add(postL);

    const postR = new THREE.Mesh(postGeo, postMat);
    postR.position.set(ropeLength, -0.6, 0);
    scene.add(postR);

    // 5. Rope Curve & Mesh
    const numPoints = 180;
    const ropePoints: THREE.Vector3[] = [];
    for (let i = 0; i <= numPoints; i++) {
      ropePoints.push(new THREE.Vector3((i / numPoints) * ropeLength, 0, 0));
    }
    const curve = new THREE.CatmullRomCurve3(ropePoints);
    const tubeGeo = new THREE.TubeGeometry(curve, numPoints, 0.08, 16, false);
    const ropeMat = new THREE.MeshStandardMaterial({
      color: 0x4f46e5,
      metalness: 0.25,
      roughness: 0.35,
    });
    const ropeMesh = new THREE.Mesh(tubeGeo, ropeMat);
    ropeMesh.castShadow = true;
    scene.add(ropeMesh);

    // 6. Styled Vectors with Pure Floating Text (No Boxes!)
    const vectorsGroup = new THREE.Group();

    // Arrow 1: Onde 1
    const arrow1 = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(1.5, 2.2, 0),
      2.0,
      0x0284c7,
      0.45,
      0.22
    );
    vectorsGroup.add(arrow1);

    // Pure text written directly above arrow 1
    const labelOnde1 = createPureTextSprite({
      text: 'Onde 1 : Sens de propagation ➔',
      subText: 'Célérité v₁ = +2.0 m/s',
      textColor: '#0284c7',
      subColor: '#0369a1',
      fontSize: 34,
      scale: [3.4, 0.9, 1],
      arrowSymbol: '➔',
    });
    labelOnde1.position.set(2.5, 2.9, 0);
    vectorsGroup.add(labelOnde1);

    // Arrow 2: Onde 2
    const arrow2 = new THREE.ArrowHelper(
      new THREE.Vector3(-1, 0, 0),
      new THREE.Vector3(8.5, 2.2, 0),
      2.0,
      0xe11d48,
      0.45,
      0.22
    );
    vectorsGroup.add(arrow2);

    // Pure text written directly above arrow 2
    const labelOnde2 = createPureTextSprite({
      text: '🠔 Onde 2 : Sens de propagation',
      subText: 'Célérité v₂ = -2.0 m/s',
      textColor: '#e11d48',
      subColor: '#9f1239',
      fontSize: 34,
      scale: [3.4, 0.9, 1],
      arrowSymbol: '🠔',
    });
    labelOnde2.position.set(7.5, 2.9, 0);
    vectorsGroup.add(labelOnde2);

    // Center encounter point
    const midMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.2 })
    );
    midMarker.position.set(ropeLength / 2, -1.2, 0);
    scene.add(midMarker);

    const labelCroisement = createPureTextSprite({
      text: 'Zone de croisement',
      subText: 'Superposition : y = y₁ + y₂',
      textColor: '#059669',
      subColor: '#047857',
      fontSize: 32,
      scale: [3.0, 0.8, 1],
    });
    labelCroisement.position.set(5.0, -0.6, 0);
    vectorsGroup.add(labelCroisement);

    scene.add(vectorsGroup);

    const celerity = 2.0;
    const pulseWidth = 1.2;

    const computeSuperposedY = (x: number, t: number): number => {
      const center1 = celerity * t;
      const dx1 = x - center1;
      let amp1 = pulseAmp1;
      let w1 = pulseWidth;

      if (modeRef.current === 'asymmetric') {
        amp1 = 1.4;
        w1 = 0.85;
      }

      let y1 = 0;
      if (Math.abs(dx1) <= w1) {
        y1 = amp1 * Math.exp(-Math.pow(dx1 / (w1 * 0.45), 2));
      }

      const center2 = ropeLength - celerity * t;
      const dx2 = x - center2;
      let amp2 = pulseAmp2;
      let w2 = pulseWidth;

      if (modeRef.current === 'destructive') {
        amp2 = -pulseAmp2;
      } else if (modeRef.current === 'asymmetric') {
        amp2 = 0.7;
        w2 = 1.6;
      }

      let y2 = 0;
      if (Math.abs(dx2) <= w2) {
        y2 = amp2 * Math.exp(-Math.pow(dx2 / (w2 * 0.45), 2));
      }

      return y1 + y2;
    };

    // Animation Loop
    let animId: number;
    let lastStamp = performance.now();

    const animate = (stamp: number) => {
      animId = requestAnimationFrame(animate);

      const deltaSec = (stamp - lastStamp) / 1000;
      lastStamp = stamp;

      if (isPlaying) {
        timeRef.current += deltaSec * simSpeed;
        if (timeRef.current > 6.0) {
          timeRef.current = 0;
        }
      }
      const t = timeRef.current;

      for (let i = 0; i <= numPoints; i++) {
        const x = (i / numPoints) * ropeLength;
        const y = computeSuperposedY(x, t);
        ropePoints[i].set(x, y, 0);
      }

      curve.points = ropePoints;
      ropeMesh.geometry.dispose();
      ropeMesh.geometry = new THREE.TubeGeometry(curve, numPoints, 0.08, 16, false);

      // Only show vectors when toggled on by user!
      vectorsGroup.visible = showVectors;

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      orbit.destroy();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isPlaying, simSpeed, mode, pulseAmp1, pulseAmp2, showVectors]);

  return (
    <div className="relative w-full h-full select-none overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50 shadow-inner">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Clean Bottom Mode Switcher (No clutter on top of the 3D scene) */}
      <div className="absolute bottom-6 left-6 z-10 flex flex-wrap items-center gap-3">
        <button
          onClick={() => {
            setMode('constructive');
            resetCollision();
          }}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
            mode === 'constructive'
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/25'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          Superposition constructive (+ +)
        </button>

        <button
          onClick={() => {
            setMode('destructive');
            resetCollision();
          }}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
            mode === 'destructive'
              ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-600/25'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          Superposition destructive (+ -)
        </button>

        <button
          onClick={() => {
            setMode('asymmetric');
            resetCollision();
          }}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
            mode === 'asymmetric'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/25'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          Profils asymétriques
        </button>

        <button
          onClick={resetCollision}
          className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 text-xs font-semibold shadow-xs"
        >
          <span>🔄</span>
          <span>Relancer</span>
        </button>
      </div>
    </div>
  );
};
