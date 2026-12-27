import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimpleOrbit } from '../../utils/threeOrbit';
import { Language, WaveParameters } from '../../types/physics';
import { soundEngine } from '../../audio/soundEffects';
import { createPureTextSprite } from '../../utils/threeLabel';

interface WaterSimProps {
  isPlaying: boolean;
  simSpeed: number;
  params: WaveParameters;
  onParamsChange: (newParams: Partial<WaveParameters>) => void;
  lang: Language;
  showVectors: boolean;
  showRuler: boolean;
}

type WaterSourceType = 'circular' | 'dual' | 'plane';

interface WaterRippleSource {
  id: number;
  x: number;
  z: number;
  t0: number;
  amplitude: number;
  isPlane?: boolean;
}

interface SplashParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export const WaterSimulation: React.FC<WaterSimProps> = ({
  isPlaying,
  simSpeed,
  params,
  showVectors,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(0);
  const sourcesRef = useRef<WaterRippleSource[]>([]);
  const nextSourceId = useRef(1);

  // Simulation mode
  const [sourceMode, setSourceMode] = useState<WaterSourceType>('circular');
  const [continuousDrip, setContinuousDrip] = useState(false);

  // Pebble Drop Animation Ref
  const pebbleAnimRef = useRef<{ active: boolean; y: number; vy: number; x: number; z: number } | null>(null);
  const pebbleMeshRef = useRef<THREE.Mesh | null>(null);

  // Splash particles
  const splashParticlesRef = useRef<SplashParticle[]>([]);
  const splashGroupRef = useRef<THREE.Group | null>(null);

  // Camera preset controller
  const setCameraViewRef = useRef<((view: 'perspective' | 'top' | 'cross') => void) | null>(null);

  // Trigger Pebble Drop
  const dropPebble = (x = 0, z = 0, amp = params.amplitude * 0.45) => {
    pebbleAnimRef.current = {
      active: true,
      y: 3.5,
      vy: 0,
      x,
      z,
    };
  };

  const triggerDualSources = () => {
    setSourceMode('dual');
    dropPebble(-2.2, 0, params.amplitude * 0.38);
    setTimeout(() => {
      sourcesRef.current.push({
        id: nextSourceId.current++,
        x: 2.2,
        z: 0,
        t0: timeRef.current + 0.25,
        amplitude: params.amplitude * 0.38,
      });
    }, 250);
  };

  const triggerPlaneWave = () => {
    setSourceMode('plane');
    soundEngine.playPulse();
    sourcesRef.current.push({
      id: nextSourceId.current++,
      x: -3.8,
      z: 0,
      t0: timeRef.current,
      amplitude: params.amplitude * 0.35,
      isPlane: true,
    });
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene & Atmosphere
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9);
    scene.fog = new THREE.Fog(0xf1f5f9, 14, 34);

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );

    const orbit = new SimpleOrbit(
      camera,
      container,
      new THREE.Vector3(0, 0.2, 0),
      12.0,
      0.15,
      Math.PI / 3.0
    );

    setCameraViewRef.current = (view: 'perspective' | 'top' | 'cross') => {
      if (view === 'perspective') {
        orbit.state.radius = 12.0;
        orbit.state.phi = Math.PI / 3.0;
        orbit.state.theta = 0.25;
      } else if (view === 'top') {
        orbit.state.radius = 13.0;
        orbit.state.phi = 0.08;
        orbit.state.theta = 0;
      } else if (view === 'cross') {
        orbit.state.radius = 11.0;
        orbit.state.phi = Math.PI / 2.05;
        orbit.state.theta = 0;
      }
      orbit.updateCamera();
    };

    // 2. High-Performance WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // 3. Realistic Sunlight & Caustic Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.85);
    scene.add(hemiLight);

    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(7, 15, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    scene.add(sun);

    const blueCausticLight = new THREE.DirectionalLight(0x0284c7, 0.5);
    blueCausticLight.position.set(-6, 8, -6);
    scene.add(blueCausticLight);

    // 4. Lab Floor Grid
    const floorGrid = new THREE.GridHelper(16, 24, 0x94a3b8, 0xcbd5e1);
    floorGrid.position.set(0, -1.6, 0);
    scene.add(floorGrid);

    // 5. Acrylic Water Basin (Cuve à ondes haute fidélité)
    const basinWidth = 8.6;
    const basinDepth = 8.6;
    const basinHeight = 1.4;

    // Glass walls with refraction
    const glassWallMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.38,
      roughness: 0.06,
      metalness: 0.05,
      transmission: 0.85,
      ior: 1.52,
      thickness: 0.2,
    });

    const bottomMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.25,
      metalness: 0.15,
    });

    // Basin base plate
    const basinBottom = new THREE.Mesh(new THREE.BoxGeometry(basinWidth + 0.3, 0.15, basinDepth + 0.3), bottomMat);
    basinBottom.position.set(0, -basinHeight / 2, 0);
    basinBottom.receiveShadow = true;
    scene.add(basinBottom);

    // Basin acrylic rim walls
    const wallThickness = 0.1;
    const wallGeoX = new THREE.BoxGeometry(basinWidth + 0.2, basinHeight, wallThickness);
    const wallGeoZ = new THREE.BoxGeometry(wallThickness, basinHeight, basinDepth);

    const wallNorth = new THREE.Mesh(wallGeoX, glassWallMat);
    wallNorth.position.set(0, 0, basinDepth / 2);
    scene.add(wallNorth);

    const wallSouth = new THREE.Mesh(wallGeoX, glassWallMat);
    wallSouth.position.set(0, 0, -basinDepth / 2);
    scene.add(wallSouth);

    const wallEast = new THREE.Mesh(wallGeoZ, glassWallMat);
    wallEast.position.set(basinWidth / 2, 0, 0);
    scene.add(wallEast);

    const wallWest = new THREE.Mesh(wallGeoZ, glassWallMat);
    wallWest.position.set(-basinWidth / 2, 0, 0);
    scene.add(wallWest);

    // Submerged grid for depth perception
    const submergedGrid = new THREE.GridHelper(basinWidth - 0.4, 16, 0x38bdf8, 0x94a3b8);
    submergedGrid.position.set(0, -basinHeight / 2 + 0.02, 0);
    scene.add(submergedGrid);

    // 6. 3D Water Surface Mesh (High Resolution Grid 120x120)
    const gridRes = 120;
    const waterGeo = new THREE.PlaneGeometry(basinWidth - 0.08, basinDepth - 0.08, gridRes, gridRes);
    waterGeo.rotateX(-Math.PI / 2);

    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7, // Deep luminous azure
      roughness: 0.1,
      metalness: 0.3,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.receiveShadow = true;
    scene.add(waterMesh);

    // Raycaster to drop pebbles by clicking anywhere on the water surface!
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onPointerDown = (event: MouseEvent) => {
      // Only handle primary click
      if (event.button !== 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObject(waterMesh);

      if (intersects.length > 0) {
        const pt = intersects[0].point;
        if (Math.abs(pt.x) < basinWidth / 2 - 0.5 && Math.abs(pt.z) < basinDepth / 2 - 0.5) {
          dropPebble(pt.x, pt.z);
        }
      }
    };
    renderer.domElement.addEventListener('dblclick', onPointerDown);

    // 7. 3D Falling Pebble (Caillou en 3D)
    const pebbleGeo = new THREE.DodecahedronGeometry(0.24, 2);
    const pebbleMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.75,
      metalness: 0.2,
    });
    const pebbleMesh = new THREE.Mesh(pebbleGeo, pebbleMat);
    pebbleMesh.castShadow = true;
    pebbleMesh.visible = false;
    scene.add(pebbleMesh);
    pebbleMeshRef.current = pebbleMesh;

    // 8. Splash Particles Group
    const splashGroup = new THREE.Group();
    scene.add(splashGroup);
    splashGroupRef.current = splashGroup;

    const dropletGeo = new THREE.SphereGeometry(0.04, 8, 8);
    const dropletMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1 });

    const triggerSplash = (sx: number, sz: number) => {
      soundEngine.playWaterDrip();
      for (let i = 0; i < 16; i++) {
        const dMesh = new THREE.Mesh(dropletGeo, dropletMat);
        dMesh.position.set(sx, 0.05, sz);
        splashGroup.add(dMesh);

        const angle = Math.random() * Math.PI * 2;
        const speed = 1.0 + Math.random() * 2.2;
        splashParticlesRef.current.push({
          mesh: dMesh,
          vx: Math.cos(angle) * speed * 0.6,
          vy: 2.2 + Math.random() * 2.0,
          vz: Math.sin(angle) * speed * 0.6,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.2,
        });
      }
    };

    // 9. Floating Cork with Physical 3D Orientation (Bouchon de liège)
    const corkGroup = new THREE.Group();

    // Cork body
    const corkMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });
    const corkMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.24, 24), corkMat);
    corkMesh.castShadow = true;
    corkGroup.add(corkMesh);

    // White rim
    const rimMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.04, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    rimMesh.position.set(0, 0.1, 0);
    corkGroup.add(rimMesh);

    // Mast and flag
    const poleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 12), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
    poleMesh.position.set(0, 0.32, 0);
    corkGroup.add(poleMesh);

    const flagMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.01), new THREE.MeshBasicMaterial({ color: 0xe11d48 }));
    flagMesh.position.set(0.13, 0.52, 0);
    corkGroup.add(flagMesh);

    // Initial cork coordinate on water
    const corkPos = { x: 2.0, z: 1.4 };
    corkGroup.position.set(corkPos.x, 0, corkPos.z);
    scene.add(corkGroup);

    // 10. Vectors with Pure Floating Text (No Boxes!)
    const vectorsGroup = new THREE.Group();

    // Radial propagation arrow
    const propDir = new THREE.Vector3(corkPos.x, 0, corkPos.z).normalize();
    const arrowProp = new THREE.ArrowHelper(
      propDir,
      new THREE.Vector3(corkPos.x, 0.2, corkPos.z),
      2.5,
      0x0284c7,
      0.5,
      0.24
    );
    vectorsGroup.add(arrowProp);

    // Pure text written directly above arrow
    const labelProp = createPureTextSprite({
      text: 'Direction de propagation',
      subText: 'Radiale ➔ (Rides concentriques)',
      textColor: '#0284c7',
      subColor: '#0369a1',
      fontSize: 36,
      scale: [3.8, 0.9, 1],
      arrowSymbol: '➔',
    });
    labelProp.position.set(corkPos.x + propDir.x * 1.6, 1.4, corkPos.z + propDir.z * 1.6);
    vectorsGroup.add(labelProp);

    // Vertical deformation arrow over cork
    const arrowDef = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(corkPos.x, 0.5, corkPos.z),
      1.8,
      0xe11d48,
      0.45,
      0.22
    );
    vectorsGroup.add(arrowDef);

    // Pure text written directly above arrow
    const labelDef = createPureTextSprite({
      text: 'Direction de déformation',
      subText: 'Verticale ↕ (Mouvement du bouchon)',
      textColor: '#e11d48',
      subColor: '#9f1239',
      fontSize: 36,
      scale: [3.8, 0.9, 1],
      arrowSymbol: '↕',
    });
    labelDef.position.set(corkPos.x, 2.7, corkPos.z);
    vectorsGroup.add(labelDef);

    scene.add(vectorsGroup);

    // Initial pebble drop
    dropPebble(0, 0);

    // Animation Loop
    let animId: number;
    let lastStamp = performance.now();
    let dripTimer = 0;

    const animate = (stamp: number) => {
      animId = requestAnimationFrame(animate);

      const deltaSec = (stamp - lastStamp) / 1000;
      lastStamp = stamp;

      if (isPlaying) {
        timeRef.current += deltaSec * simSpeed;

        if (continuousDrip) {
          dripTimer += deltaSec * simSpeed;
          if (dripTimer >= 1.0 / params.frequency) {
            dripTimer = 0;
            const sx = sourceMode === 'dual' ? (Math.random() > 0.5 ? -2.2 : 2.2) : 0;
            sourcesRef.current.push({
              id: nextSourceId.current++,
              x: sx,
              z: 0,
              t0: timeRef.current,
              amplitude: params.amplitude * 0.28,
            });
            triggerSplash(sx, 0);
            if (sourcesRef.current.length > 25) {
              sourcesRef.current.shift();
            }
          }
        }
      }

      const t = timeRef.current;

      // 1. Animate Pebble Drop
      if (pebbleAnimRef.current && pebbleAnimRef.current.active) {
        const p = pebbleAnimRef.current;
        p.vy += 9.8 * deltaSec * 3.0; // Gravity
        p.y -= p.vy * deltaSec;

        pebbleMesh.position.set(p.x, p.y, p.z);
        pebbleMesh.visible = true;

        if (p.y <= 0) {
          p.active = false;
          pebbleMesh.visible = false;
          triggerSplash(p.x, p.z);

          sourcesRef.current.push({
            id: nextSourceId.current++,
            x: p.x,
            z: p.z,
            t0: t,
            amplitude: params.amplitude * 0.45,
          });

          if (sourcesRef.current.length > 25) {
            sourcesRef.current.shift();
          }
        }
      }

      // 2. Animate Splash Particles
      for (let i = splashParticlesRef.current.length - 1; i >= 0; i--) {
        const sp = splashParticlesRef.current[i];
        sp.life += deltaSec;
        sp.vy -= 9.8 * deltaSec * 2.5;
        sp.mesh.position.x += sp.vx * deltaSec;
        sp.mesh.position.y += sp.vy * deltaSec;
        sp.mesh.position.z += sp.vz * deltaSec;

        const scale = Math.max(0, 1 - sp.life / sp.maxLife);
        sp.mesh.scale.set(scale, scale, scale);

        if (sp.life >= sp.maxLife || sp.mesh.position.y <= 0) {
          splashGroup.remove(sp.mesh);
          splashParticlesRef.current.splice(i, 1);
        }
      }

      // 3. Compute Water Mesh 3D Deformation z(x,y,t)
      const positions = waterGeo.attributes.position;
      const v = params.speed * 0.7;
      const k = 2 * Math.PI * params.frequency;
      let corkHeight = 0;
      let corkSlopeX = 0;
      let corkSlopeZ = 0;

      for (let i = 0; i < positions.count; i++) {
        const px = positions.getX(i);
        const pz = positions.getZ(i);
        let py = 0;

        for (const src of sourcesRef.current) {
          if (src.isPlane) {
            // Plane wave along X axis
            const dist = px - src.x;
            const travelTime = dist / v;
            const dt = t - src.t0;
            if (dt >= travelTime && dt - travelTime < 5.0 && dist >= 0) {
              const phase = k * (dt - travelTime);
              const atten = Math.exp(-params.damping * dist * 0.3);
              py += src.amplitude * Math.sin(phase) * Math.exp(-(dt - travelTime) * 0.8) * atten;
            }
          } else {
            // Circular wave
            const dist = Math.hypot(px - src.x, pz - src.z);
            const travelTime = dist / v;
            const dt = t - src.t0;

            if (dt >= travelTime && dt - travelTime < 4.5) {
              const phase = k * (dt - travelTime);
              const atten = (1 / Math.sqrt(Math.max(0.4, dist))) * Math.exp(-params.damping * dist * 0.4);
              py += src.amplitude * Math.sin(phase) * Math.exp(-(dt - travelTime) * 1.2) * atten;
            }
          }
        }

        positions.setY(i, py);

        // Check cork position
        const distToCork = Math.hypot(px - corkPos.x, pz - corkPos.z);
        if (distToCork < 0.25) {
          corkHeight = py;
          corkSlopeX = py * 0.8;
          corkSlopeZ = py * 0.8;
        }
      }

      positions.needsUpdate = true;
      waterGeo.computeVertexNormals();

      // 4. Update Cork Position & Natural Buoyancy Tilt
      corkGroup.position.y = corkHeight;
      corkGroup.rotation.z = -corkSlopeX * 0.8;
      corkGroup.rotation.x = corkSlopeZ * 0.8;

      // 5. Update Vectors
      arrowDef.position.set(corkPos.x, corkHeight + 0.35, corkPos.z);
      arrowProp.position.set(corkPos.x, corkHeight + 0.1, corkPos.z);
      labelDef.position.set(corkPos.x, corkHeight + 2.7, corkPos.z);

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
      renderer.domElement.removeEventListener('dblclick', onPointerDown);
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
    continuousDrip,
    sourceMode,
    showVectors,
    isPlaying,
    simSpeed,
  ]);

  return (
    <div className="relative w-full h-full select-none overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50 shadow-inner">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Left: 3D Camera Angles View Selector */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-white/95 backdrop-blur-md p-1 rounded-xl border border-slate-200 shadow-xs">
        <button
          onClick={() => setCameraViewRef.current?.('perspective')}
          className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:text-sky-700 hover:bg-slate-100 rounded-lg transition-all"
        >
          Perspective 3D
        </button>
        <button
          onClick={() => setCameraViewRef.current?.('top')}
          className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:text-sky-700 hover:bg-slate-100 rounded-lg transition-all"
        >
          Vue de dessus (2D)
        </button>
        <button
          onClick={() => setCameraViewRef.current?.('cross')}
          className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:text-sky-700 hover:bg-slate-100 rounded-lg transition-all"
        >
          Vue en coupe (Profil)
        </button>
      </div>

      {/* Interactive Water Experiment Modes (Document 1 & Document 3) */}
      <div className="absolute bottom-6 left-6 z-10 flex flex-wrap items-center gap-3">
        {/* Pebble Drop (Doc 1) */}
        <button
          onClick={() => {
            setSourceMode('circular');
            dropPebble(0, 0);
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all hover:scale-105 active:scale-95 ${
            sourceMode === 'circular'
              ? 'bg-sky-600 hover:bg-sky-500 text-white shadow-sky-600/25'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <span className="text-base">🪨</span>
          <span>Lâcher un caillou (Onde circulaire - Doc 1)</span>
        </button>

        {/* Dual Sources Superposition (Doc 3) */}
        <button
          onClick={triggerDualSources}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all hover:scale-105 active:scale-95 ${
            sourceMode === 'dual'
              ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/25'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <span className="text-base">🌊</span>
          <span>Deux sources synchrones (Superposition & Interférences - Doc 3)</span>
        </button>

        {/* Plane Waves (Réglette vibrante) */}
        <button
          onClick={triggerPlaneWave}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all hover:scale-105 active:scale-95 ${
            sourceMode === 'plane'
              ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/25'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <span className="text-base">📏</span>
          <span>Réglette (Ondes rectilignes)</span>
        </button>

        {/* Continuous Drip */}
        <button
          onClick={() => setContinuousDrip(!continuousDrip)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
            continuousDrip
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/25'
              : 'bg-white/95 text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <span>💧</span>
          <span>{continuousDrip ? 'Arrêter le goutte-à-goutte' : 'Goutte-à-goutte périodique'}</span>
        </button>
      </div>
    </div>
  );
};
