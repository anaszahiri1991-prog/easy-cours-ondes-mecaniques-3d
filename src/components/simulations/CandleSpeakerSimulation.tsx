import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimpleOrbit } from '../../utils/threeOrbit';
import { Language } from '../../types/physics';
import { soundEngine } from '../../audio/soundEffects';
import { createPureTextSprite } from '../../utils/threeLabel';

interface CandleSpeakerSimProps {
  isPlaying: boolean;
  simSpeed: number;
  lang: Language;
  showVectors: boolean;
}

export const CandleSpeakerSimulation: React.FC<CandleSpeakerSimProps> = ({
  isPlaying,
  simSpeed,
  showVectors,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [frequency, setFrequency] = useState(3);
  const [amplitude, setAmplitude] = useState(1.2);
  const [showWaveFronts, setShowWaveFronts] = useState(true);

  const freqRef = useRef(frequency);
  const ampRef = useRef(amplitude);
  const timeRef = useRef(0);

  useEffect(() => {
    freqRef.current = frequency;
  }, [frequency]);

  useEffect(() => {
    ampRef.current = amplitude;
  }, [amplitude]);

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
      new THREE.Vector3(4, 1.3, 0),
      12.5,
      0.1,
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

    const candleGlow = new THREE.PointLight(0xf59e0b, 1.8, 14);
    candleGlow.position.set(4, 2.5, 1);
    scene.add(candleGlow);

    // 4. Lab Bench
    const benchGroup = new THREE.Group();
    const benchTop = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.3, 4),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.1 })
    );
    benchTop.position.set(4, -0.15, 0);
    benchTop.receiveShadow = true;
    benchGroup.add(benchTop);

    const grid = new THREE.GridHelper(16, 24, 0x94a3b8, 0xcbd5e1);
    grid.position.set(4, 0.01, 0);
    benchGroup.add(grid);
    scene.add(benchGroup);

    // 5. Loudspeaker
    const speakerGroup = new THREE.Group();

    const boxMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.35 });
    const speakerBox = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 2.0), boxMat);
    speakerBox.position.set(-1.0, 1.3, 0);
    speakerBox.castShadow = true;
    speakerGroup.add(speakerBox);

    const rimMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.2 });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.08, 20, 36), rimMat);
    rim.position.set(-0.19, 1.3, 0);
    rim.rotation.y = Math.PI / 2;
    speakerGroup.add(rim);

    const coneGeo = new THREE.ConeGeometry(0.8, 0.5, 36, 1, true);
    coneGeo.rotateZ(-Math.PI / 2);
    const coneMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const coneMesh = new THREE.Mesh(coneGeo, coneMat);
    coneMesh.position.set(-0.25, 1.3, 0);
    speakerGroup.add(coneMesh);

    const capGeo = new THREE.SphereGeometry(0.24, 20, 20);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.25 });
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.position.set(-0.05, 1.3, 0);
    speakerGroup.add(capMesh);

    const speakerLabel = createPureTextSprite({
      text: 'Haut-parleur',
      subText: 'Source sonore',
      textColor: '#0f172a',
      fontSize: 30,
      scale: [2.5, 0.7, 1],
    });
    speakerLabel.position.set(-1.0, 3.0, 0);
    speakerGroup.add(speakerLabel);

    scene.add(speakerGroup);

    // 6. Candles Array
    const candleCount = 7;
    const candles: {
      group: THREE.Group;
      flameMesh: THREE.Mesh;
      baseX: number;
    }[] = [];

    const waxMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.45 });
    const wickMat = new THREE.MeshBasicMaterial({ color: 0x1c1917 });

    const flameMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf97316,
      emissiveIntensity: 0.95,
      roughness: 0.15,
    });

    for (let i = 0; i < candleCount; i++) {
      const cGroup = new THREE.Group();
      const x = 1.2 + i * 1.1;

      const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.0, 20), waxMat);
      wax.position.set(0, 0.5, 0);
      wax.castShadow = true;
      cGroup.add(wax);

      const stand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.28, 0.08, 20),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65 })
      );
      stand.position.set(0, 0.04, 0);
      cGroup.add(stand);

      const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.15, 8), wickMat);
      wick.position.set(0, 1.06, 0);
      cGroup.add(wick);

      const flameGeo = new THREE.ConeGeometry(0.13, 0.4, 20);
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(0, 1.3, 0);
      cGroup.add(flame);

      cGroup.position.set(x, 0, 0);
      scene.add(cGroup);

      candles.push({
        group: cGroup,
        flameMesh: flame,
        baseX: x,
      });
    }

    // 7. Sound Wavefronts
    const wavePlanes: THREE.Mesh[] = [];
    const planeGeo = new THREE.PlaneGeometry(0.12, 2.2);
    planeGeo.rotateY(Math.PI / 2);
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    });

    for (let w = 0; w < 12; w++) {
      const pMesh = new THREE.Mesh(planeGeo, planeMat);
      pMesh.position.set(w * 0.8, 1.3, 0);
      scene.add(pMesh);
      wavePlanes.push(pMesh);
    }

    // 8. Vectors with Pure Floating Text (No Boxes!)
    const vectorsGroup = new THREE.Group();

    // Propagation arrow
    const arrowProp = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(2.5, 2.7, 0),
      3.0,
      0x0284c7,
      0.5,
      0.24
    );
    vectorsGroup.add(arrowProp);

    // Pure text written directly above the arrow
    const labelProp = createPureTextSprite({
      text: 'Direction de propagation du son',
      subText: 'Horizontale ➔',
      textColor: '#0284c7',
      subColor: '#0369a1',
      fontSize: 36,
      scale: [3.8, 0.9, 1],
      arrowSymbol: '➔',
    });
    labelProp.position.set(4.0, 3.4, 0);
    vectorsGroup.add(labelProp);

    // Deformation arrow
    const arrowDef = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(3.0, 1.8, 0),
      2.5,
      0xe11d48,
      0.45,
      0.22
    );
    vectorsGroup.add(arrowDef);

    // Pure text written directly above the arrow
    const labelDef = createPureTextSprite({
      text: 'Direction d\'oscillation de la flamme',
      subText: 'Horizontale ⟷ (∥ Propagation)',
      textColor: '#e11d48',
      subColor: '#9f1239',
      fontSize: 36,
      scale: [3.8, 0.9, 1],
      arrowSymbol: '⟷',
    });
    labelDef.position.set(4.25, 2.25, 0);
    vectorsGroup.add(labelDef);

    scene.add(vectorsGroup);

    const soundSpeed = 4.0;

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
      const f = freqRef.current;
      const amp = ampRef.current;

      if (isPlaying) {
        soundEngine.updateSpeakerTone(true, f, amp);
      } else {
        soundEngine.stopSpeakerTone();
      }

      // Speaker Cone Vibration
      const coneDisplacement = amp * 0.12 * Math.sin(2 * Math.PI * f * t);
      coneMesh.position.x = -0.25 + coneDisplacement;
      capMesh.position.x = -0.05 + coneDisplacement;

      // Candle Flames oscillation
      candles.forEach((c) => {
        const delay = c.baseX / soundSpeed;
        const phase = 2 * Math.PI * f * (t - delay);

        const flameShift = amp * 0.22 * Math.sin(phase);
        c.flameMesh.position.x = flameShift;
        c.flameMesh.rotation.z = -flameShift * 1.5;

        const flicker = 1 + 0.08 * Math.sin(stamp * 0.02 + c.baseX);
        c.flameMesh.scale.set(flicker, flicker, flicker);
      });

      // Wavefront positions
      const lambda = soundSpeed / f;
      wavePlanes.forEach((wp, idx) => {
        const xPos = ((t * soundSpeed + idx * (lambda / 2)) % 8.5);
        wp.position.x = xPos;
        wp.visible = showWaveFronts && xPos > 0.2 && xPos < 8.2;
      });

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
      soundEngine.stopSpeakerTone();
      orbit.destroy();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isPlaying, simSpeed, showWaveFronts, showVectors]);

  return (
    <div className="relative w-full h-full select-none overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50 shadow-inner">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Controls */}
      <div className="absolute bottom-6 left-6 z-10 flex flex-wrap items-center gap-3">
        <div className="bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-200 flex items-center gap-3 text-xs text-slate-700 shadow-xs">
          <span className="font-semibold">Fréquence du son :</span>
          <input
            type="range"
            min="1"
            max="6"
            step="0.5"
            value={frequency}
            onChange={(e) => setFrequency(parseFloat(e.target.value))}
            className="w-24 accent-sky-600 cursor-pointer"
          />
          <span className="font-mono font-bold text-sky-700">{frequency} Hz</span>
        </div>

        <div className="bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-200 flex items-center gap-3 text-xs text-slate-700 shadow-xs">
          <span className="font-semibold">Amplitude :</span>
          <input
            type="range"
            min="0.4"
            max="2.0"
            step="0.2"
            value={amplitude}
            onChange={(e) => setAmplitude(parseFloat(e.target.value))}
            className="w-24 accent-amber-500 cursor-pointer"
          />
          <span className="font-mono font-bold text-amber-700">{amplitude.toFixed(1)}</span>
        </div>

        <button
          onClick={() => setShowWaveFronts(!showWaveFronts)}
          className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
            showWaveFronts
              ? 'bg-sky-600 text-white border-sky-600 shadow-md shadow-sky-600/25'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          {showWaveFronts ? 'Masquer les fronts d\'onde' : 'Afficher les fronts d\'onde'}
        </button>
      </div>
    </div>
  );
};
