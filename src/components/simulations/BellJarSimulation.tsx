import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimpleOrbit } from '../../utils/threeOrbit';
import { Language } from '../../types/physics';
import { soundEngine } from '../../audio/soundEffects';
import { createPureTextSprite } from '../../utils/threeLabel';

interface BellJarSimProps {
  isPlaying: boolean;
  lang: Language;
}

export const BellJarSimulation: React.FC<BellJarSimProps> = ({ isPlaying }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pressure, setPressure] = useState(1.0);
  const [isPumping, setIsPumping] = useState(false);
  const [isAlarmOn, setIsAlarmOn] = useState(true);

  const pressureRef = useRef(1.0);
  const isPumpingRef = useRef(false);
  const isAlarmOnRef = useRef(true);
  const isPlayingRef = useRef(isPlaying);

  useEffect(() => {
    isPumpingRef.current = isPumping;
  }, [isPumping]);

  useEffect(() => {
    isAlarmOnRef.current = isAlarmOn;
  }, [isAlarmOn]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene & Environment
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);
    scene.fog = new THREE.Fog(0xf8fafc, 12, 28);

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    const orbit = new SimpleOrbit(
      camera,
      container,
      new THREE.Vector3(1.2, 1.4, 0),
      9.5,
      0.15,
      Math.PI / 2.8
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

    const rimLight = new THREE.DirectionalLight(0x0284c7, 0.4);
    rimLight.position.set(-6, 4, -4);
    scene.add(rimLight);

    // 4. Lab Table
    const tableMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.1 });
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.0, 0.25, 36), tableMat);
    tableTop.position.set(1.0, -0.12, 0);
    tableTop.receiveShadow = true;
    scene.add(tableTop);

    const basePlateMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.2 });
    const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.14, 36), basePlateMat);
    basePlate.position.set(0, 0, 0);
    basePlate.castShadow = true;
    scene.add(basePlate);

    // 5. Glass Bell Jar
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.38,
      roughness: 0.05,
      metalness: 0.05,
      transmission: 0.92,
      ior: 1.52,
      thickness: 0.25,
    });

    const jarGroup = new THREE.Group();
    const cylinderMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.2, 36, 1, true), glassMat);
    cylinderMesh.position.set(0, 1.1, 0);
    jarGroup.add(cylinderMesh);

    const domeMesh = new THREE.Mesh(new THREE.SphereGeometry(1.5, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), glassMat);
    domeMesh.position.set(0, 2.2, 0);
    jarGroup.add(domeMesh);

    const knobMesh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 20), glassMat);
    knobMesh.position.set(0, 3.8, 0);
    jarGroup.add(knobMesh);

    scene.add(jarGroup);

    // Pure text label
    const jarLabel = createPureTextSprite({
      text: 'Cloche à vide en verre',
      textColor: '#0f172a',
      fontSize: 28,
      scale: [2.8, 0.7, 1],
    });
    jarLabel.position.set(0, 4.3, 0);
    scene.add(jarLabel);

    // 6. Alarm Clock inside
    const clockGroup = new THREE.Group();
    const clockBodyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.5, roughness: 0.25 });
    const clockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.25, 28), clockBodyMat);
    clockBody.rotation.x = Math.PI / 2;
    clockBody.castShadow = true;
    clockGroup.add(clockBody);

    const faceMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.42, 28), faceMat);
    clockFace.position.set(0, 0, 0.13);
    clockGroup.add(clockFace);

    const bellMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 });
    const bellL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2), bellMat);
    bellL.position.set(-0.35, 0.5, 0);
    bellL.rotation.z = -Math.PI / 4;
    clockGroup.add(bellL);

    const bellR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2), bellMat);
    bellR.position.set(0.35, 0.5, 0);
    bellR.rotation.z = Math.PI / 4;
    clockGroup.add(bellR);

    const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.04), bellMat);
    hammer.position.set(0, 0.48, 0);
    clockGroup.add(hammer);

    clockGroup.position.set(0, 0.6, 0);
    scene.add(clockGroup);

    // Acoustic rings
    const soundRings: THREE.Mesh[] = [];
    for (let r = 0; r < 4; r++) {
      const ringGeo = new THREE.RingGeometry(0.6 + r * 0.22, 0.64 + r * 0.22, 36);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.set(0, 0.6, 0);
      ringMesh.rotation.x = Math.PI / 2;
      scene.add(ringMesh);
      soundRings.push(ringMesh);
    }

    // 7. Vacuum Pump & Tubing
    const pumpGroup = new THREE.Group();
    const pumpBodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 });
    const pumpBody = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.2), pumpBodyMat);
    pumpBody.position.set(3.4, 0.5, 0);
    pumpBody.castShadow = true;
    pumpGroup.add(pumpBody);

    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.05, 0),
      new THREE.Vector3(1.0, 0.08, 0.4),
      new THREE.Vector3(2.0, 0.15, 0.2),
      new THREE.Vector3(2.7, 0.4, 0),
    ]);
    const hoseGeo = new THREE.TubeGeometry(hoseCurve, 24, 0.07, 16, false);
    const hoseMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4 });
    const hoseMesh = new THREE.Mesh(hoseGeo, hoseMat);
    pumpGroup.add(hoseMesh);

    // Manometer
    const gaugeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 28), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
    gaugeBase.rotation.x = Math.PI / 2;
    gaugeBase.position.set(3.0, 1.25, 0.4);
    pumpGroup.add(gaugeBase);

    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.28, 0.02), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
    needle.position.set(3.0, 1.25, 0.46);
    pumpGroup.add(needle);

    // Pure text label
    const manometerLabel = createPureTextSprite({
      text: 'Manomètre à vide',
      subText: 'Indicateur de pression P',
      textColor: '#0f172a',
      fontSize: 26,
      scale: [2.5, 0.7, 1],
    });
    manometerLabel.position.set(3.0, 1.95, 0.4);
    pumpGroup.add(manometerLabel);

    scene.add(pumpGroup);

    // 8. Air Molecules
    const moleculeCount = 180;
    const molGeo = new THREE.SphereGeometry(0.035, 10, 10);
    const molMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.1 });
    const molecules: { mesh: THREE.Mesh; vx: number; vy: number; vz: number }[] = [];

    for (let i = 0; i < moleculeCount; i++) {
      const mesh = new THREE.Mesh(molGeo, molMat);
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * 1.3;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = 0.2 + Math.random() * 2.2;

      mesh.position.set(x, y, z);
      scene.add(mesh);

      molecules.push({
        mesh,
        vx: (Math.random() - 0.5) * 1.6,
        vy: (Math.random() - 0.5) * 1.6,
        vz: (Math.random() - 0.5) * 1.6,
      });
    }

    // Animation Loop
    let animId: number;
    let lastStamp = performance.now();
    let ringPhase = 0;

    const animate = (stamp: number) => {
      animId = requestAnimationFrame(animate);

      const deltaSec = (stamp - lastStamp) / 1000;
      lastStamp = stamp;

      if (isPumpingRef.current && pressureRef.current > 0.0) {
        pressureRef.current = Math.max(0, pressureRef.current - deltaSec * 0.25);
        setPressure(pressureRef.current);
      } else if (!isPumpingRef.current && pressureRef.current < 1.0) {
        pressureRef.current = Math.min(1.0, pressureRef.current + deltaSec * 0.4);
        setPressure(pressureRef.current);
      }

      const p = pressureRef.current;

      if (isAlarmOnRef.current && isPlayingRef.current) {
        soundEngine.updateBellAlarm(true, p);
      } else {
        soundEngine.stopBellAlarm();
      }

      needle.rotation.z = (1.0 - p) * 2.5 - 1.25;

      if (isAlarmOnRef.current && isPlayingRef.current) {
        hammer.rotation.z = Math.sin(stamp * 0.06) * 0.35;
      }

      ringPhase += deltaSec * 4;
      soundRings.forEach((ring, idx) => {
        const ringScale = 1 + ((ringPhase + idx * 0.3) % 1.2);
        ring.scale.set(ringScale, ringScale, 1);
        const ringMat = ring.material as THREE.MeshBasicMaterial;
        ringMat.opacity = Math.max(0, p * 0.65 * (1 - (ringScale - 1) / 1.2));
      });

      const activeCount = Math.floor(moleculeCount * p);
      molecules.forEach((m, idx) => {
        if (idx < activeCount) {
          m.mesh.visible = true;
          m.mesh.position.x += m.vx * deltaSec;
          m.mesh.position.y += m.vy * deltaSec;
          m.mesh.position.z += m.vz * deltaSec;

          const currR = Math.hypot(m.mesh.position.x, m.mesh.position.z);
          if (currR > 1.35) {
            m.vx *= -1;
            m.vz *= -1;
          }
          if (m.mesh.position.y < 0.15 || m.mesh.position.y > 2.8) {
            m.vy *= -1;
          }
        } else {
          m.mesh.visible = false;
        }
      });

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
      soundEngine.stopBellAlarm();
      orbit.destroy();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full select-none overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50 shadow-inner">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Controls */}
      <div className="absolute bottom-6 left-6 z-10 flex flex-wrap items-center gap-3">
        <button
          onClick={() => setIsPumping(!isPumping)}
          className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-bold text-xs shadow-md transition-all hover:scale-105 active:scale-95 ${
            isPumping
              ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/25'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/25'
          }`}
        >
          <span className="text-base">{isPumping ? '⏹️' : '🌪️'}</span>
          <span>
            {isPumping ? 'Arrêter la pompe à vide' : 'Créer le vide dans la cloche (Démarrer la pompe)'}
          </span>
        </button>

        <button
          onClick={() => setIsAlarmOn(!isAlarmOn)}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-semibold border transition-all ${
            isAlarmOn
              ? 'bg-white/95 text-slate-800 border-slate-200 hover:bg-slate-100'
              : 'bg-slate-200 text-slate-500 border-transparent'
          }`}
        >
          <span>{isAlarmOn ? '🔔' : '🔕'}</span>
          <span>{isAlarmOn ? 'Réveil sonore actif' : 'Réveil arrêté'}</span>
        </button>

        <div className="bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-200 flex items-center gap-3 text-xs text-slate-700 shadow-xs">
          <span className="font-semibold">Pression :</span>
          <span className="font-mono font-bold text-sky-700">{(pressure * 1.0).toFixed(2)} Atm</span>
          <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-rose-500 transition-all duration-300"
              style={{ width: `${Math.round(pressure * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
