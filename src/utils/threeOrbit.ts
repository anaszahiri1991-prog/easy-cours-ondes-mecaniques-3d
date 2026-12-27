import * as THREE from 'three';

export interface OrbitState {
  radius: number;
  theta: number; // Azimuthal angle around Y axis
  phi: number;   // Polar angle from Y axis
  target: THREE.Vector3;
}

export class SimpleOrbit {
  private domElement: HTMLElement;
  private camera: THREE.PerspectiveCamera;
  private isDragging = false;
  private isPanning = false;
  private previousMousePosition = { x: 0, y: 0 };
  
  public state: OrbitState;
  public minDistance = 2;
  public maxDistance = 25;
  public minPolar = 0.05;
  public maxPolar = Math.PI - 0.05;
  private defaultState: OrbitState;

  constructor(
    camera: THREE.PerspectiveCamera,
    domElement: HTMLElement,
    initialTarget = new THREE.Vector3(0, 0, 0),
    initialDistance = 10,
    initialTheta = 0,
    initialPhi = Math.PI / 3
  ) {
    this.camera = camera;
    this.domElement = domElement;
    this.state = {
      radius: initialDistance,
      theta: initialTheta,
      phi: initialPhi,
      target: initialTarget.clone(),
    };
    this.defaultState = {
      radius: initialDistance,
      theta: initialTheta,
      phi: initialPhi,
      target: initialTarget.clone(),
    };

    this.updateCamera();
    this.bindEvents();
  }

  public reset() {
    this.state.radius = this.defaultState.radius;
    this.state.theta = this.defaultState.theta;
    this.state.phi = this.defaultState.phi;
    this.state.target.copy(this.defaultState.target);
    this.updateCamera();
  }

  public updateCamera() {
    this.state.phi = Math.max(this.minPolar, Math.min(this.maxPolar, this.state.phi));
    this.state.radius = Math.max(this.minDistance, Math.min(this.maxDistance, this.state.radius));

    const x = this.state.target.x + this.state.radius * Math.sin(this.state.phi) * Math.sin(this.state.theta);
    const y = this.state.target.y + this.state.radius * Math.cos(this.state.phi);
    const z = this.state.target.z + this.state.radius * Math.sin(this.state.phi) * Math.cos(this.state.theta);

    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.state.target);
  }

  private bindEvents() {
    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0) {
        this.isDragging = true;
      } else if (e.button === 2) {
        this.isPanning = true;
      }
      this.previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - this.previousMousePosition.x;
      const deltaY = e.clientY - this.previousMousePosition.y;

      if (this.isDragging) {
        this.state.theta -= deltaX * 0.008;
        this.state.phi -= deltaY * 0.008;
        this.updateCamera();
      } else if (this.isPanning) {
        const panSpeed = 0.005 * this.state.radius;
        const forward = new THREE.Vector3();
        this.camera.getWorldDirection(forward);
        const right = new THREE.Vector3().crossVectors(forward, this.camera.up).normalize();
        const up = new THREE.Vector3().crossVectors(right, forward).normalize();

        this.state.target.addScaledVector(right, -deltaX * panSpeed);
        this.state.target.addScaledVector(up, deltaY * panSpeed);
        this.updateCamera();
      }

      this.previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      this.isDragging = false;
      this.isPanning = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = e.deltaY * 0.003;
      this.state.radius *= 1 + zoomFactor;
      this.updateCamera();
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    // Touch support
    let touchStartDist = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else if (e.touches.length === 2) {
        this.isDragging = false;
        touchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1 && this.isDragging) {
        const deltaX = e.touches[0].clientX - this.previousMousePosition.x;
        const deltaY = e.touches[0].clientY - this.previousMousePosition.y;
        this.state.theta -= deltaX * 0.008;
        this.state.phi -= deltaY * 0.008;
        this.updateCamera();
        this.previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const factor = touchStartDist / (dist || 1);
        this.state.radius *= 1 + (factor - 1) * 0.05;
        this.updateCamera();
        touchStartDist = dist;
      }
    };

    const onTouchEnd = () => {
      this.isDragging = false;
    };

    this.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    this.domElement.addEventListener('wheel', onWheel, { passive: false });
    this.domElement.addEventListener('contextmenu', onContextMenu);

    this.domElement.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    this.destroy = () => {
      this.domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      this.domElement.removeEventListener('wheel', onWheel);
      this.domElement.removeEventListener('contextmenu', onContextMenu);
      this.domElement.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }

  public destroy: () => void = () => {};
}
