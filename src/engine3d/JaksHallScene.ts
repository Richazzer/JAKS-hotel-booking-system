import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import type { TourHotspotId } from '../types/jaks';

export interface HotspotInfo {
  id: TourHotspotId;
  label: string;
  subtitle: string;
  camPos: [number, number, number];
  target: [number, number, number];
}

export const JAKS_HOTSPOTS: HotspotInfo[] = [
  {
    id: 'grand-hall',
    label: 'Grand Hall',
    subtitle: 'Expansive main sanctuary with warm architectural proportions.',
    camPos: [0, 7.5, 22],
    target: [0, 3.2, -4],
  },
  {
    id: 'reception',
    label: 'Reception',
    subtitle: 'Serene pre-function arrival lounge and welcome gallery.',
    camPos: [-4, 3.4, 24],
    target: [0, 2.2, 16],
  },
  {
    id: 'stage',
    label: 'Stage',
    subtitle: 'Elevated ceremonial and keynote stage with warm uplighting.',
    camPos: [0, 4.2, -6],
    target: [0, 3.0, -18],
  },
  {
    id: 'seating',
    label: 'Seating',
    subtitle: 'Ivory and champagne banquet rounds arranged for effortless flow.',
    camPos: [9.5, 2.4, 6.5],
    target: [3.5, 1.0, -1.5],
  },
  {
    id: 'facilities',
    label: 'Facilities',
    subtitle: 'Climate-controlled acoustic hall, VIP wing & service access.',
    camPos: [-13, 5.2, 11],
    target: [-16, 2.6, -2],
  },
];

export class JaksHallScene {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private animationId = 0;

  constructor(container: HTMLElement, onReady?: () => void) {
    this.container = container;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#101010');
    this.scene.fog = new THREE.FogExp2('#101010', 0.012);

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.2, 200);
    this.camera.position.set(0, 5.8, 25);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.maxPolarAngle = Math.PI / 2.02;
    this.controls.minDistance = 2;
    this.controls.maxDistance = 32;
    this.controls.target.set(0, 3.0, -2);

    this.buildLighting();
    this.buildArchitecturalShell();
    this.buildChandeliers();
    this.buildStageAndBackdrop();
    this.buildBanquetSeating();
    this.buildReceptionLounge();

    window.addEventListener('resize', this.handleResize);
    this.animate();

    if (onReady) setTimeout(onReady, 250);
  }

  private buildLighting(): void {
    this.scene.add(new THREE.HemisphereLight('#f4efe6', '#25221e', 0.7));
    const keyLight = new THREE.DirectionalLight('#fff5e4', 1.4);
    keyLight.position.set(10, 18, 12);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    this.scene.add(keyLight);

    for (const x of [-15.5, 15.5]) {
      for (const z of [-12, 0, 12]) {
        const wallWash = new THREE.PointLight('#c6a66b', 1.1, 16, 1.5);
        wallWash.position.set(x, 2.2, z);
        this.scene.add(wallWash);
      }
    }
  }

  private buildArchitecturalShell(): void {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 50),
      new THREE.MeshStandardMaterial({ color: '#25221e', roughness: 0.22, metalness: 0.15 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const runner = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 34),
      new THREE.MeshStandardMaterial({ color: '#c6a66b', roughness: 0.85 })
    );
    runner.rotation.x = -Math.PI / 2;
    runner.position.set(0, 0.015, 2);
    runner.receiveShadow = true;
    this.scene.add(runner);

    const wallMat = new THREE.MeshStandardMaterial({ color: '#1a1816', roughness: 0.78 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 11, 50), wallMat);
    leftWall.position.set(-18, 5.5, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 11, 50), wallMat);
    rightWall.position.set(18, 5.5, 0);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(36, 11, 0.6), wallMat);
    backWall.position.set(0, 5.5, -25);
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(36, 11, 0.6), wallMat);
    frontWall.position.set(0, 5.5, 25);
    this.scene.add(leftWall, rightWall, backWall, frontWall);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 50),
      new THREE.MeshStandardMaterial({ color: '#141311', roughness: 0.65, side: THREE.DoubleSide })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 11;
    this.scene.add(ceiling);

    const goldTrim = new THREE.MeshStandardMaterial({
      color: '#c6a66b',
      roughness: 0.35,
      metalness: 0.65,
    });
    for (const x of [-17.4, 17.4]) {
      for (const z of [-18, -12, -6, 0, 6, 12, 18]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 11, 0.8), goldTrim);
        col.position.set(x, 5.5, z);
        this.scene.add(col);
      }
    }
  }

  private buildChandeliers(): void {
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#c6a66b',
      emissive: '#785d2e',
      emissiveIntensity: 0.45,
      metalness: 0.8,
      roughness: 0.25,
    });
    const crystalMat = new THREE.MeshBasicMaterial({ color: '#fff7e6' });

    for (const z of [-9, 2, 13]) {
      const group = new THREE.Group();
      group.position.set(0, 9.2, z);

      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.08, 12, 48), ringMat);
      outerRing.rotation.x = Math.PI / 2;
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.06, 12, 36), ringMat);
      innerRing.rotation.x = Math.PI / 2;
      innerRing.position.y = -0.45;

      const coreGlow = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), crystalMat);
      coreGlow.position.y = -0.25;

      const light = new THREE.PointLight('#ffe8c2', 2.2, 26, 1.4);
      light.position.y = -0.6;

      group.add(outerRing, innerRing, coreGlow, light);
      this.scene.add(group);
    }
  }

  private buildStageAndBackdrop(): void {
    const stageDeck = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.9, 7.5),
      new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.35 })
    );
    stageDeck.position.set(0, 0.45, -19.5);
    stageDeck.receiveShadow = true;
    this.scene.add(stageDeck);

    const archMat = new THREE.MeshStandardMaterial({ color: '#c6a66b', metalness: 0.7, roughness: 0.3 });
    const backdrop = new THREE.Mesh(
      new THREE.BoxGeometry(12, 6.2, 0.3),
      new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.85 })
    );
    backdrop.position.set(0, 4.0, -22.8);
    this.scene.add(backdrop);

    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.25, 0.45), archMat);
    frameTop.position.set(0, 7.1, -22.75);
    this.scene.add(frameTop);

    const stageSpot = new THREE.SpotLight('#fff1d6', 3.5, 32, Math.PI / 4, 0.4);
    stageSpot.position.set(0, 10.5, -12);
    stageSpot.target.position.set(0, 2, -20);
    this.scene.add(stageSpot, stageSpot.target);
  }

  private buildBanquetSeating(): void {
    const clothMat = new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.75 });
    const chairMat = new THREE.MeshStandardMaterial({ color: '#c6a66b', roughness: 0.4, metalness: 0.45 });
    const centerpieceMat = new THREE.MeshStandardMaterial({
      color: '#c6a66b',
      emissive: '#573d14',
      emissiveIntensity: 0.5,
    });

    const tableCoords: [number, number][] = [
      [-8.5, -9], [-8.5, -1.5], [-8.5, 6],
      [8.5, -9], [8.5, -1.5], [8.5, 6],
    ];

    for (const [tx, tz] of tableCoords) {
      const tableGroup = new THREE.Group();
      tableGroup.position.set(tx, 0, tz);

      const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.75, 0.82, 24), clothMat);
      tableTop.position.y = 0.41;
      tableTop.castShadow = true;
      tableTop.receiveShadow = true;

      const centerpiece = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.48, 12), centerpieceMat);
      centerpiece.position.y = 1.06;
      tableGroup.add(tableTop, centerpiece);

      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const chair = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.92, 0.46), chairMat);
        chair.position.set(Math.cos(angle) * 2.25, 0.46, Math.sin(angle) * 2.25);
        chair.lookAt(0, 0.46, 0);
        chair.castShadow = true;
        tableGroup.add(chair);
      }
      this.scene.add(tableGroup);
    }
  }

  private buildReceptionLounge(): void {
    const sofaMat = new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.65 });
    const tableMat = new THREE.MeshStandardMaterial({ color: '#c6a66b', metalness: 0.6, roughness: 0.3 });

    const loungeL = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.78, 1.1), sofaMat);
    loungeL.position.set(-7.5, 0.39, 17);
    const loungeR = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.78, 1.1), sofaMat);
    loungeR.position.set(7.5, 0.39, 17);
    const coffeeL = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.42, 20), tableMat);
    coffeeL.position.set(-7.5, 0.21, 15.2);
    const coffeeR = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.42, 20), tableMat);
    coffeeR.position.set(7.5, 0.21, 15.2);
    this.scene.add(loungeL, loungeR, coffeeL, coffeeR);
  }

  public focusHotspot(id: TourHotspotId): HotspotInfo {
    const info = JAKS_HOTSPOTS.find((h) => h.id === id) ?? JAKS_HOTSPOTS[0];
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);

    gsap.to(this.camera.position, {
      x: info.camPos[0], y: info.camPos[1], z: info.camPos[2], duration: 1.5, ease: 'power3.inOut',
    });
    gsap.to(this.controls.target, {
      x: info.target[0], y: info.target[1], z: info.target[2], duration: 1.5, ease: 'power3.inOut',
    });
    return info;
  }

  public resetToEntrance(): void {
    this.focusHotspot('grand-hall');
  }

  private handleResize = (): void => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private animate = (): void => {
    this.animationId = requestAnimationFrame(this.animate);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);
    cancelAnimationFrame(this.animationId);
    window.removeEventListener('resize', this.handleResize);
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
