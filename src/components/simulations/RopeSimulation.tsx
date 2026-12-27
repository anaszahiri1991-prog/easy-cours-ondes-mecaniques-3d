import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimpleOrbit } from '../../utils/threeOrbit';
import { Language, WaveParameters } from '../../types/physics';
import { soundEngine } from '../../audio/soundEffects';
import { createPureTextSprite } from '../../utils/threeLabel';

interface RopeSimProps {
  isPlaying: boolean;
  simSpeed: number;
  params: WaveParameters;
  onParamsChange: (newParams: Partial<WaveParameters>) => void;
  lang: Language;
  showVectors: boolean;
  showRuler: boolean;
  showPointM: boolean;
}

export interface MarkedRopePoint {
  id: string;
  label: string;
  x: number;
  color: string;
  hex: number;
}

export const MARKED_POINTS: MarkedRopePoint[] = [
  { id: 'm1', label: 'M₁', x: 2.0, color: '#059669', hex: 0x059669 },
  { id: 'm2', label: 'M₂', x: 4.0, color: '#d97706', hex: 0xd97706 },
  { id: 'm3', label: 'M₃', x: 6.0, color: '#dc2626', hex: 0xdc2626 },
  { id: 'm4', label: 'M₄', x: 8.0, color: '#7c3aed', hex: 0x7c3aed },
];

export const RopeSimulation: React.FC<RopeSimProps> = ({
  isPlaying,
  simSpeed,
  params,
  showVectors,
  showRuler,
  showPointM,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(0);
  const pulsesRef = useRef<{ t0: number; amp: number; width: number }[]>([]);

  // Mode: multiple points (M1, M2, M3, M4) vs single point M
  const [multiPoints, setMultiPoints] = useState(true);

  const ropeLength = 10;
  const numPoints = 180;

  const triggerPulse = () => {
    soundEngine.playPulse();
    pulsesRef.current.push({
      t0: timeRef.current,
      amp: params.amplitude,
      width: params.pulseWidth,
    });
    if (pulsesRef.current.length > 8) {
      pulsesRef.current.shift();
    }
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

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x0284c7, 0.35);
    fillLight.position.set(-6, 4, -4);
    scene.add(fillLight);

    const warmAccent = new THREE.PointLight(0xf59e0b, 1.2, 18);
    warmAccent.position.set(0, 3, 2);
    scene.add(warmAccent);

    // 4. Bench & Floor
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

    // Posts & Pulley
    const postMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.85,
      roughness: 0.2,
    });
    const postGeo = new THREE.CylinderGeometry(0.09, 0.12, 1.8, 24);

    const postLeft = new THREE.Mesh(postGeo, postMat);
    postLeft.position.set(0, -0.6, 0);
    postLeft.castShadow = true;
    scene.add(postLeft);

    const postRight = new THREE.Mesh(postGeo, postMat);
    postRight.position.set(ropeLength, -0.6, 0);
    postRight.castShadow = true;
    scene.add(postRight);

    const wheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.04, 16, 32),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8 })
    );
    wheel.position.set(ropeLength, 0, 0);
    wheel.rotation.y = Math.PI / 2;
    scene.add(wheel);

    const mass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.45, 24),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.9 })
    );
    mass.position.set(ropeLength + 0.35, -0.7, 0);
    scene.add(mass);

    // 5. Rope Curve & Mesh
    const ropePoints: THREE.Vector3[] = [];
    for (let i = 0; i <= numPoints; i++) {
      ropePoints.push(new THREE.Vector3((i / numPoints) * ropeLength, 0, 0));
    }
    const curve = new THREE.CatmullRomCurve3(ropePoints);
    const tubeGeo = new THREE.TubeGeometry(curve, numPoints, 0.075, 16, false);
    const ropeMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.35,
      metalness: 0.15,
    });
    const ropeMesh = new THREE.Mesh(tubeGeo, ropeMat);
    ropeMesh.castShadow = true;
    scene.add(ropeMesh);

    // Source S oscillator bead
    const sMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 24, 24),
      new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x0369a1,
        emissiveIntensity: 0.5,
      })
    );
    sMesh.position.set(0, 0, 0);
    scene.add(sMesh);

    const sLabel = createPureTextSprite({
      text: 'Source S',
      subText: 'yₛ(t)',
      textColor: '#0284c7',
      subColor: '#0369a1',
      fontSize: 32,
      scale: [2.0, 0.7, 1],
    });
    sLabel.position.set(0, 0.75, 0);
    scene.add(sLabel);

    // Single point M
    const singleMMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 24, 24),
      new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        emissive: 0xb91c1c,
        emissiveIntensity: 0.7,
      })
    );
    singleMMesh.position.set(params.pointMPos, 0, 0);
    scene.add(singleMMesh);

    const singleMLabel = createPureTextSprite({
      text: 'Point M',
      subText: `τ = ${(params.pointMPos / params.speed).toFixed(2)} s`,
      textColor: '#dc2626',
      subColor: '#7f1d1d',
      fontSize: 32,
      scale: [2.2, 0.75, 1],
    });
    singleMLabel.position.set(params.pointMPos, 0.85, 0);
    scene.add(singleMLabel);

    // 6. Multiple Marked Points (M1, M2, M3, M4)
    const multiPointsGroup = new THREE.Group();

    const multiPointsObjects = MARKED_POINTS.map((pt) => {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 24, 24),
        new THREE.MeshStandardMaterial({
          color: pt.hex,
          emissive: pt.hex,
          emissiveIntensity: 0.5,
          roughness: 0.2,
        })
      );
      bead.position.set(pt.x, 0, 0);
      multiPointsGroup.add(bead);

      const baseMarker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.1, 12),
        new THREE.MeshBasicMaterial({ color: pt.hex })
      );
      baseMarker.position.set(pt.x, 0, 0);
      multiPointsGroup.add(baseMarker);

      const tau = (pt.x / params.speed).toFixed(2);
      const labelSprite = createPureTextSprite({
        text: `${pt.label}`,
        subText: `τ = ${tau} s`,
        textColor: pt.color,
        subColor: pt.color,
        fontSize: 34,
        scale: [2.0, 0.75, 1],
      });
      labelSprite.position.set(pt.x, 0.8, 0);
      multiPointsGroup.add(labelSprite);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(pt.x, 0, 0),
        new THREE.Vector3(pt.x, 0, 0),
      ]);
      const lineMat = new THREE.LineBasicMaterial({ color: pt.hex, transparent: true, opacity: 0.6 });
      const guideLine = new THREE.Line(lineGeo, lineMat);
      multiPointsGroup.add(guideLine);

      return {
        pt,
        bead,
        labelSprite,
        guideLine,
      };
    });

    scene.add(multiPointsGroup);

    // Pedagogical law floating text
    const pedagogicalLawSprite = createPureTextSprite({
      text: 'Tout point M reproduit le même mouvement que la source S avec le retard τ = SM / v',
      subText: 'y_M(t) = y_S(t - τ) : Les points oscillent verticalement sans se déplacer horizontalement',
      textColor: '#0f172a',
      subColor: '#0369a1',
      fontSize: 27,
      scale: [6.8, 0.95, 1],
    });
    pedagogicalLawSprite.position.set(ropeLength / 2, 2.5, -0.6);
    scene.add(pedagogicalLawSprite);

    // 7. Vectors Group with Pure Floating Text
    const vectorsGroup = new THREE.Group();

    const arrowProp = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(2.0, 1.8, 0),
      2.5,
      0x0284c7,
      0.5,
      0.24
    );
    vectorsGroup.add(arrowProp);

    const labelProp = createPureTextSprite({
      text: 'Direction de propagation',
      subText: 'Horizontale ➔',
      textColor: '#0284c7',
      subColor: '#0369a1',
      fontSize: 36,
      scale: [3.6, 0.9, 1],
      arrowSymbol: '➔',
    });
    labelProp.position.set(3.25, 2.5, 0);
    vectorsGroup.add(labelProp);

    const arrowDef = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(2.0, 0.9, 0),
      1.9,
      0xe11d48,
      0.45,
      0.22
    );
    vectorsGroup.add(arrowDef);

    const labelDef = createPureTextSprite({
      text: 'Direction de perturbation',
      subText: 'Verticale ↕ (⟂ Propagation)',
      textColor: '#e11d48',
      subColor: '#9f1239',
      fontSize: 36,
      scale: [3.8, 0.9, 1],
      arrowSymbol: '↕',
    });
    labelDef.position.set(2.0, 3.2, 0);
    vectorsGroup.add(labelDef);

    scene.add(vectorsGroup);

    // 8. 3D Ruler
    const rulerGroup = new THREE.Group();
    const rulerBar = new THREE.Mesh(
      new THREE.BoxGeometry(ropeLength, 0.12, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 })
    );
    rulerBar.position.set(ropeLength / 2, -1.2, 0);
    rulerGroup.add(rulerBar);

    for (let m = 0; m <= ropeLength; m++) {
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
    const computeDisplacement = (x: number, t: number): number => {
      const v = params.speed;
      let y = 0;

      if (params.waveType === 'sinusoidal') {
        const arrivalTime = x / v;
        if (t >= arrivalTime) {
          const dt = t - arrivalTime;
          const k = 2 * Math.PI * params.frequency;
          y = params.amplitude * Math.sin(k * dt) * Math.exp(-params.damping * x);
        }
      } else {
        for (const p of pulsesRef.current) {
          const distTraveled = v * (t - p.t0);
          const dx = x - distTraveled;
          if (p.t0 <= t && Math.abs(dx) <= p.width) {
            if (params.waveType === 'triangular') {
              y += p.amp * (1 - Math.abs(dx) / p.width) * Math.exp(-params.damping * x);
            } else {
              y += p.amp * Math.exp(-Math.pow(dx / (p.width * 0.45), 2)) * Math.exp(-params.damping * x);
            }
          }
        }
      }
      return y;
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

      // Update rope points
      for (let i = 0; i <= numPoints; i++) {
        const x = (i / numPoints) * ropeLength;
        const y = computeDisplacement(x, t);
        ropePoints[i].set(x, y, 0);
      }

      curve.points = ropePoints;
      ropeMesh.geometry.dispose();
      ropeMesh.geometry = new THREE.TubeGeometry(curve, numPoints, 0.075, 16, false);

      // Source position
      const sY = computeDisplacement(0, t);
      sMesh.position.set(0, sY, 0);
      sLabel.position.set(0, sY + 0.75, 0);

      // Single Point M position
      const singleMY = computeDisplacement(params.pointMPos, t);
      singleMMesh.position.set(params.pointMPos, singleMY, 0);
      singleMLabel.position.set(params.pointMPos, singleMY + 0.85, 0);

      // Multiple Points (M1, M2, M3, M4) positions
      multiPointsObjects.forEach(({ pt, bead, labelSprite, guideLine }) => {
        const ptY = computeDisplacement(pt.x, t);
        bead.position.set(pt.x, ptY, 0);
        labelSprite.position.set(pt.x, ptY + 0.8, 0);

        const lineGeo = guideLine.geometry as THREE.BufferGeometry;
        const posAttr = lineGeo.attributes.position;
        posAttr.setXYZ(0, pt.x, 0, 0);
        posAttr.setXYZ(1, pt.x, ptY, 0);
        posAttr.needsUpdate = true;
      });

      // Visibilities
      vectorsGroup.visible = showVectors;
      rulerGroup.visible = showRuler;

      if (multiPoints) {
        multiPointsGroup.visible = showPointM;
        singleMMesh.visible = false;
        singleMLabel.visible = false;
        pedagogicalLawSprite.visible = showPointM;
      } else {
        multiPointsGroup.visible = false;
        singleMMesh.visible = showPointM;
        singleMLabel.visible = showPointM;
        pedagogicalLawSprite.visible = false;
      }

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
    params.pointMPos,
    params.waveType,
    params.pulseWidth,
    multiPoints,
    showVectors,
    showRuler,
    showPointM,
    isPlaying,
    simSpeed,
  ]);

  return (
    <div className="relative w-full h-full select-none overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50 shadow-inner">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Action Buttons */}
      <div className="absolute bottom-6 left-6 z-10 flex flex-wrap items-center gap-3">
        {params.waveType !== 'sinusoidal' && (
          <button
            onClick={triggerPulse}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-xs shadow-md shadow-amber-500/25 transition-all transform hover:scale-105 active:scale-95"
          >
            <span className="text-base">⚡</span>
            <span>Créer une perturbation (Impulsion)</span>
          </button>
        )}

        {/* Toggle Multiple Points vs Single Point */}
        <button
          onClick={() => setMultiPoints(!multiPoints)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
            multiPoints
              ? 'bg-sky-600 text-white border-sky-600 shadow-md shadow-sky-600/25'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <span className="text-sm">{multiPoints ? '🟢' : '⚪'}</span>
          <span>
            {multiPoints
              ? 'Points multiples activés (M₁, M₂, M₃, M₄)'
              : 'Activer les points multiples (M₁, M₂, M₃, M₄)'}
          </span>
        </button>
      </div>

      {/* Multiple Points Legend Bar */}
      {multiPoints && showPointM && (
        <div className="absolute bottom-6 right-6 z-10 flex items-center gap-2 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-200 text-[11px] font-mono shadow-xs text-slate-700">
          <span className="font-bold text-slate-500">Points suivis :</span>
          {MARKED_POINTS.map((pt) => {
            const tau = (pt.x / params.speed).toFixed(2);
            return (
              <span key={pt.id} className="flex items-center gap-1 font-semibold" style={{ color: pt.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pt.color }}></span>
                <span>{pt.label} (τ = {tau}s)</span>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};
