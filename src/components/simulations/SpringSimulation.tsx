import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SimpleOrbit } from '../../utils/threeOrbit';
import { Language, WaveParameters } from '../../types/physics';
import { soundEngine } from '../../audio/soundEffects';
import { createPureTextSprite } from '../../utils/threeLabel';

interface SpringSimProps {
  isPlaying: boolean;
  simSpeed: number;
  params: WaveParameters;
  onParamsChange: (newParams: Partial<WaveParameters>) => void;
  lang: Language;
  showVectors: boolean;
  showRuler: boolean;
}

export const SpringSimulation: React.FC<SpringSimProps> = ({
  isPlaying,
  simSpeed,
  params,
  showVectors,
  showRuler,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(0);
  const pulsesRef = useRef<{ t0: number; amp: number; width: number }[]>([]);

  const springLength = 10;
  const totalCoils = 48;
  const coilRadius = 0.65;
  const segmentsPerCoil = 20;

  const triggerCompression = () => {
    soundEngine.playPulse();
    pulsesRef.current.push({
      t0: timeRef.current,
      amp: params.amplitude * 0.75,
      width: params.pulseWidth * 1.3,
    });
    if (pulsesRef.current.length > 8) {
      pulsesRef.current.shift();
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene & Soft Environment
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
      13.5,
      0.1,
      Math.PI / 2.6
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

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const cyanLight = new THREE.DirectionalLight(0x0284c7, 0.4);
    cyanLight.position.set(-6, 4, -4);
    scene.add(cyanLight);

    // 4. Bench & Supports
    const benchGroup = new THREE.Group();
    const benchTop = new THREE.Mesh(
      new THREE.BoxGeometry(springLength + 2.4, 0.25, 3.2),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.1 })
    );
    benchTop.position.set(springLength / 2, -1.6, 0);
    benchGroup.add(benchTop);

    const grid = new THREE.GridHelper(springLength + 2, 24, 0x94a3b8, 0xcbd5e1);
    grid.position.set(springLength / 2, -1.46, 0);
    benchGroup.add(grid);
    scene.add(benchGroup);

    const wallGeo = new THREE.BoxGeometry(0.35, 1.8, 1.8);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.25 });

    const wallRight = new THREE.Mesh(wallGeo, wallMat);
    wallRight.position.set(springLength + 0.18, 0, 0);
    wallRight.castShadow = true;
    scene.add(wallRight);

    const wallLeft = new THREE.Mesh(wallGeo, wallMat);
    wallLeft.position.set(-0.18, 0, 0);
    wallLeft.castShadow = true;
    scene.add(wallLeft);

    // 5. Helical Spring
    const totalPoints = totalCoils * segmentsPerCoil;
    const initialPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= totalPoints; i++) {
      const u = i / totalPoints;
      const x = u * springLength;
      const theta = u * totalCoils * Math.PI * 2;
      const y = Math.sin(theta) * coilRadius;
      const z = Math.cos(theta) * coilRadius;
      initialPoints.push(new THREE.Vector3(x, y, z));
    }

    const curve = new THREE.CatmullRomCurve3(initialPoints);
    const tubeGeo = new THREE.TubeGeometry(curve, totalPoints, 0.055, 12, false);
    const springMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      metalness: 0.75,
      roughness: 0.25,
    });
    const springMesh = new THREE.Mesh(tubeGeo, springMat);
    springMesh.castShadow = true;
    scene.add(springMesh);

    // 6. Styled Vectors with Pure Floating Text (No Boxes!)
    const vectorsGroup = new THREE.Group();

    // --- Vector 1: Direction de propagation (Cyan horizontal arrow) ---
    const arrowProp = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(2.5, 2.3, 0),
      2.6,
      0x0284c7,
      0.5,
      0.24
    );
    vectorsGroup.add(arrowProp);

    // Pure text written directly above the arrow without any box/container
    const labelProp = createPureTextSprite({
      text: 'Direction de propagation',
      subText: 'Horizontale ➔',
      textColor: '#0284c7',
      subColor: '#0369a1',
      fontSize: 36,
      scale: [3.6, 0.9, 1],
      arrowSymbol: '➔',
    });
    labelProp.position.set(3.8, 3.0, 0);
    vectorsGroup.add(labelProp);

    // --- Vector 2: Direction de déformation (Rose horizontal arrow) ---
    const arrowDef = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(2.5, 1.3, 0),
      2.6,
      0xe11d48,
      0.5,
      0.24
    );
    vectorsGroup.add(arrowDef);

    // Pure text written directly above the arrow without any box/container
    const labelDef = createPureTextSprite({
      text: 'Direction de déformation',
      subText: 'Horizontale ⟷ (∥ Propagation)',
      textColor: '#e11d48',
      subColor: '#9f1239',
      fontSize: 36,
      scale: [3.8, 0.9, 1],
      arrowSymbol: '⟷',
    });
    labelDef.position.set(3.8, 1.85, 0);
    vectorsGroup.add(labelDef);

    scene.add(vectorsGroup);

    // 7. 3D Ruler
    const rulerGroup = new THREE.Group();
    const rulerBar = new THREE.Mesh(
      new THREE.BoxGeometry(springLength, 0.12, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 })
    );
    rulerBar.position.set(springLength / 2, -1.2, 0);
    rulerGroup.add(rulerBar);

    for (let m = 0; m <= springLength; m++) {
      const isMajor = m % 2 === 0;
      const tick = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, isMajor ? 0.28 : 0.18, 0.08),
        new THREE.MeshBasicMaterial({ color: 0x0f172a })
      );
      tick.position.set(m, -1.2, 0.04);
      rulerGroup.add(tick);

      if (m % 2 === 0) {
        const meterLabel = createPureTextSprite({
          text: `${m} m`,
          textColor: '#334155',
          fontSize: 26,
          scale: [0.65, 0.35, 1],
        });
        meterLabel.position.set(m, -1.45, 0);
        rulerGroup.add(meterLabel);
      }
    }
    scene.add(rulerGroup);

    // Physics
    const computeLongitudinalShift = (x0: number, t: number): number => {
      const v = params.speed;
      let dx = 0;

      if (params.waveType === 'sinusoidal') {
        const arrivalTime = x0 / v;
        if (t >= arrivalTime) {
          const dt = t - arrivalTime;
          const k = 2 * Math.PI * params.frequency;
          dx = params.amplitude * 0.5 * Math.sin(k * dt) * Math.exp(-params.damping * x0);
        }
      } else {
        for (const p of pulsesRef.current) {
          const dist = v * (t - p.t0);
          const distDiff = x0 - dist;
          if (p.t0 <= t && Math.abs(distDiff) <= p.width) {
            const w = p.width;
            dx += p.amp * Math.sin((Math.PI * distDiff) / w) * Math.exp(-params.damping * x0);
          }
        }
      }
      return dx;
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
      }
      const t = timeRef.current;

      const dynamicPoints: THREE.Vector3[] = [];
      for (let i = 0; i <= totalPoints; i++) {
        const u = i / totalPoints;
        const x0 = u * springLength;
        const dx = computeLongitudinalShift(x0, t);
        const currentX = Math.max(0, Math.min(springLength, x0 + dx));

        const theta = u * totalCoils * Math.PI * 2;
        const y = Math.sin(theta) * coilRadius;
        const z = Math.cos(theta) * coilRadius;

        dynamicPoints.push(new THREE.Vector3(currentX, y, z));
      }

      curve.points = dynamicPoints;
      springMesh.geometry.dispose();
      springMesh.geometry = new THREE.TubeGeometry(curve, totalPoints, 0.055, 12, false);

      // Only show vectors when toggled on by user!
      vectorsGroup.visible = showVectors;
      rulerGroup.visible = showRuler;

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
  }, [
    params.amplitude,
    params.frequency,
    params.speed,
    params.damping,
    params.waveType,
    params.pulseWidth,
    showVectors,
    showRuler,
    isPlaying,
    simSpeed,
  ]);

  return (
    <div className="relative w-full h-full select-none overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50 shadow-inner">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Action Button matching Document 1 */}
      <div className="absolute bottom-6 left-6 z-10">
        <button
          onClick={triggerCompression}
          className="flex items-center gap-2.5 px-5 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white font-bold text-xs shadow-md shadow-rose-500/25 transition-all transform hover:scale-105 active:scale-95"
        >
          <span className="text-base">✊</span>
          <span>Comprimer quelques spires d'un ressort puis les libérer</span>
        </button>
      </div>
    </div>
  );
};
