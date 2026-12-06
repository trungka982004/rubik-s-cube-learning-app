import {
  type CubeColorScheme,
  type CubeFace,
  type CubeSituation,
  type ParsedMove,
  STANDARD_FACE_COLORS,
  type Vec3Int,
  getCubeSituation,
  parseAlgorithm,
  parseMove,
  resolveMoveFromSurfaceDrag,
} from '@cubilingo/shared';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type CubeFaceSnapshot = Record<CubeFace, string[][]>;

export interface CubeEngineOptions {
  container: HTMLElement;
  interactive?: boolean;
  enableLayerDrag?: boolean;
  autoRotate?: boolean;
  highlightFace?: CubeFace | null;
  lessonId?: string;
  situation?: string;
  skin?: CubeColorScheme;
  moveDurationMs?: number;
  onMoveComplete?: (move: ParsedMove) => void;
  onQueueStateChange?: (isAnimating: boolean) => void;
  onStateChange?: (faces: CubeFaceSnapshot) => void;
  onContextLost?: () => void;
}

interface StickerUserData {
  isSticker: true;
  faceKey: CubeFace;
  stickerHex: string;
  cubieGroup: THREE.Group;
}

interface SurfaceDragState {
  startClientX: number;
  startClientY: number;
  hitPointWorld: THREE.Vector3;
  cubieGroup: THREE.Group;
  faceNormal: Vec3Int;
  cubiePosition: Vec3Int;
}

interface QueuedMove {
  move: ParsedMove;
  stepIndex?: number;
  totalSteps?: number;
  onStep?: (move: ParsedMove, stepIndex: number, totalSteps: number) => void;
}

interface SkinStyle {
  coreColor: number;
  coreRoughness: number;
  coreMetalness: number;
  stickerRoughness: number;
  stickerEmissiveBoost: number;
}

const SKIN_STYLES: Record<CubeColorScheme, SkinStyle> = {
  standard: {
    coreColor: 0x111827,
    coreRoughness: 0.4,
    coreMetalness: 0.1,
    stickerRoughness: 0.15,
    stickerEmissiveBoost: 0,
  },
  cyberpunk: {
    coreColor: 0x090d16,
    coreRoughness: 0.25,
    coreMetalness: 0.45,
    stickerRoughness: 0.1,
    stickerEmissiveBoost: 0.22,
  },
  pastel: {
    coreColor: 0x1e293b,
    coreRoughness: 0.55,
    coreMetalness: 0.05,
    stickerRoughness: 0.35,
    stickerEmissiveBoost: 0.04,
  },
  carbon: {
    coreColor: 0x0b0f14,
    coreRoughness: 0.32,
    coreMetalness: 0.65,
    stickerRoughness: 0.22,
    stickerEmissiveBoost: 0.02,
  },
};

const ALL_FACES: readonly CubeFace[] = ['R', 'L', 'U', 'D', 'F', 'B'];
const SURFACE_DRAG_THRESHOLD_PX = 18;

function isCubeFace(value: string | null | undefined): value is CubeFace {
  return Boolean(value && ALL_FACES.includes(value as CubeFace));
}

function clampLayerCoord(value: number): -1 | 0 | 1 {
  const rounded = Math.round(value);
  if (rounded <= -1) return -1;
  if (rounded >= 1) return 1;
  return 0;
}

function snapCubiePosition(vec: THREE.Vector3): Vec3Int {
  return {
    x: clampLayerCoord(vec.x),
    y: clampLayerCoord(vec.y),
    z: clampLayerCoord(vec.z),
  };
}

function snapPrincipalNormal(vec: THREE.Vector3): Vec3Int {
  const ax = Math.abs(vec.x);
  const ay = Math.abs(vec.y);
  const az = Math.abs(vec.z);
  if (ax >= ay && ax >= az) {
    return { x: vec.x >= 0 ? 1 : -1, y: 0, z: 0 };
  }
  if (ay >= ax && ay >= az) {
    return { x: 0, y: vec.y >= 0 ? 1 : -1, z: 0 };
  }
  return { x: 0, y: 0, z: vec.z >= 0 ? 1 : -1 };
}

function getCameraAnglesForFace(
  face: CubeFace | null,
  situation: CubeSituation | null
): { x: number; y: number } {
  switch (face) {
    case 'R':
      return { x: 0.32, y: -Math.PI / 3 };
    case 'L':
      return { x: 0.32, y: Math.PI / 3 };
    case 'U':
      return { x: 0.82, y: -0.32 };
    case 'D':
      return { x: -0.82, y: -0.32 };
    case 'F':
      return { x: 0.22, y: -0.15 };
    case 'B':
      return { x: 0.22, y: Math.PI - 0.15 };
    default:
      if (situation?.defaultCameraAngles) {
        return situation.defaultCameraAngles;
      }
      return { x: 0.45, y: -0.55 };
  }
}

export class CubeEngine {
  private readonly container: HTMLElement;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly cubeGroup: THREE.Group;

  private cubies: THREE.Group[] = [];
  private stickerMeshes: THREE.Object3D[] = [];
  private highlightOverlayMesh: THREE.Mesh | null = null;
  private shadowPlaneMesh: THREE.Mesh | null = null;
  private disposableGeometries: THREE.BufferGeometry[] = [];
  private disposableMaterials: THREE.Material[] = [];
  private disposableTextures: THREE.Texture[] = [];
  private sceneGeometries: THREE.BufferGeometry[] = [];
  private sceneMaterials: THREE.Material[] = [];

  private interactive: boolean;
  private enableLayerDrag: boolean;
  private autoRotate: boolean;
  private highlightFace: CubeFace | null;
  private situationKey?: string;
  private skin: CubeColorScheme;
  private moveDurationMs: number;

  private onMoveComplete?: (move: ParsedMove) => void;
  private onQueueStateChange?: (isAnimating: boolean) => void;
  private onStateChange?: (faces: CubeFaceSnapshot) => void;
  private onContextLost?: () => void;

  private isDragging = false;
  private activePointerId: number | null = null;
  private previousPointer = { x: 0, y: 0 };
  private surfaceDrag: SurfaceDragState | null = null;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();

  private animFrameId = 0;
  private moveFrameId = 0;
  private isRotating = false;
  private moveQueue: QueuedMove[] = [];
  private resizeObserver: ResizeObserver | null = null;
  private disposed = false;

  private readonly onPointerDownBound: (e: PointerEvent) => void;
  private readonly onPointerMoveBound: (e: PointerEvent) => void;
  private readonly onPointerUpBound: (e: PointerEvent) => void;
  private readonly onContextLostBound: (e: Event) => void;

  constructor(options: CubeEngineOptions) {
    this.container = options.container;
    this.interactive = options.interactive ?? true;
    this.enableLayerDrag = options.enableLayerDrag ?? true;
    this.autoRotate = options.autoRotate ?? false;
    this.highlightFace = options.highlightFace ?? null;
    this.situationKey = options.lessonId ?? options.situation;
    this.skin = options.skin ?? 'standard';
    this.moveDurationMs = options.moveDurationMs ?? 220;
    this.onMoveComplete = options.onMoveComplete;
    this.onQueueStateChange = options.onQueueStateChange;
    this.onStateChange = options.onStateChange;
    this.onContextLost = options.onContextLost;

    const width = Math.max(120, this.container.clientWidth || 260);
    const height = Math.max(120, this.container.clientHeight || 260);

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
    this.camera.position.set(4.5, 4.2, 5.8);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.touchAction = 'none';

    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    // Studio 3-point + hemisphere lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.15);
    this.scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.85);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(8, 14, 10);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.75);
    fillLight.position.set(-9, -6, -8);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfde047, 0.4);
    rimLight.position.set(0, -10, 8);
    this.scene.add(rimLight);

    // Subtle ground shadow catcher plane (tracked in sceneGeometries/sceneMaterials so rebuildCube never disposes it)
    const shadowPlaneGeo = new THREE.PlaneGeometry(14, 14);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.2 });
    this.sceneGeometries.push(shadowPlaneGeo);
    this.sceneMaterials.push(shadowPlaneMat);
    this.shadowPlaneMesh = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    this.shadowPlaneMesh.rotation.x = -Math.PI / 2;
    this.shadowPlaneMesh.position.y = -2.65;
    this.shadowPlaneMesh.receiveShadow = true;
    this.scene.add(this.shadowPlaneMesh);

    this.cubeGroup = new THREE.Group();
    this.scene.add(this.cubeGroup);

    this.rebuildCube();

    // Pointer / Orbit controls
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onPointerMoveBound = this.handlePointerMove.bind(this);
    this.onPointerUpBound = this.handlePointerUp.bind(this);
    this.onContextLostBound = this.handleContextLost.bind(this);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointermove', this.onPointerMoveBound);
    window.addEventListener('pointerup', this.onPointerUpBound);
    window.addEventListener('pointercancel', this.onPointerUpBound);
    dom.addEventListener('webglcontextlost', this.onContextLostBound, false);

    // Responsive ResizeObserver
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || this.disposed) return;
        const nextWidth = Math.max(120, Math.round(entry.contentRect.width));
        const nextHeight = Math.max(120, Math.round(entry.contentRect.height));
        this.resize(nextWidth, nextHeight);
      });
      this.resizeObserver.observe(this.container);
    }

    this.startRenderLoop();
  }

  private trackGeometry<T extends THREE.BufferGeometry>(geo: T): T {
    this.disposableGeometries.push(geo);
    return geo;
  }

  private trackMaterial<T extends THREE.Material>(mat: T): T {
    this.disposableMaterials.push(mat);
    return mat;
  }

  private trackTexture<T extends THREE.Texture>(tex: T): T {
    this.disposableTextures.push(tex);
    return tex;
  }

  private clearCubeResources(): void {
    if (this.moveFrameId) {
      cancelAnimationFrame(this.moveFrameId);
      this.moveFrameId = 0;
    }
    this.isRotating = false;
    this.moveQueue = [];
    this.onQueueStateChange?.(false);

    while (this.cubeGroup.children.length > 0) {
      const child = this.cubeGroup.children[0];
      if (child) {
        this.cubeGroup.remove(child);
      }
    }
    this.cubies = [];
    this.stickerMeshes = [];
    this.highlightOverlayMesh = null;
    this.surfaceDrag = null;

    for (const geo of this.disposableGeometries) {
      geo.dispose();
    }
    for (const mat of this.disposableMaterials) {
      mat.dispose();
    }
    for (const tex of this.disposableTextures) {
      tex.dispose();
    }
    this.disposableGeometries = [];
    this.disposableMaterials = [];
    this.disposableTextures = [];
  }

  private createCenterStickerTexture(
    faceName: CubeFace,
    isHighlighted: boolean
  ): THREE.CanvasTexture | null {
    if (typeof document === 'undefined') return null;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.clearRect(0, 0, 256, 256);

    if (isHighlighted) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      ctx.beginPath();
      ctx.arc(128, 128, 96, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 12;
      ctx.strokeStyle = '#FDE047';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 124px Rubik, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(faceName, 128, 134);
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.44)';
      ctx.beginPath();
      ctx.arc(128, 128, 76, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 90px Rubik, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(faceName, 128, 132);
    }

    const texture = this.trackTexture(new THREE.CanvasTexture(canvas));
    texture.needsUpdate = true;
    return texture;
  }

  private createFaceHighlightOverlay(face: CubeFace): THREE.Mesh | null {
    if (typeof document === 'undefined') return null;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.clearRect(0, 0, 512, 512);

    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.fillRect(16, 16, 480, 480);

    ctx.lineWidth = 26;
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeRect(16, 16, 480, 480);

    ctx.lineWidth = 14;
    ctx.strokeStyle = '#38BDF8';
    ctx.strokeRect(28, 28, 456, 456);

    const cornerLen = 90;
    ctx.lineWidth = 20;
    ctx.strokeStyle = '#FDE047';

    // 4 Corner brackets
    ctx.beginPath();
    ctx.moveTo(12, 12 + cornerLen);
    ctx.lineTo(12, 12);
    ctx.lineTo(12 + cornerLen, 12);
    ctx.moveTo(500 - cornerLen, 12);
    ctx.lineTo(500, 12);
    ctx.lineTo(500, 12 + cornerLen);
    ctx.moveTo(12, 500 - cornerLen);
    ctx.lineTo(12, 500);
    ctx.lineTo(12 + cornerLen, 500);
    ctx.moveTo(500 - cornerLen, 500);
    ctx.lineTo(500, 500);
    ctx.lineTo(500, 500 - cornerLen);
    ctx.stroke();

    // Header pill badge
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(146, 22, 220, 52, 14);
    } else {
      ctx.rect(146, 22, 220, 52);
    }
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.font = '900 30px Rubik, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`MẶT ${face}`, 256, 49);

    const texture = this.trackTexture(new THREE.CanvasTexture(canvas));
    texture.needsUpdate = true;

    const geo = this.trackGeometry(new THREE.PlaneGeometry(2.98, 2.98));
    const mat = this.trackMaterial(
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );

    const mesh = new THREE.Mesh(geo, mat);
    const offset = 1.53;

    switch (face) {
      case 'R':
        mesh.position.set(offset, 0, 0);
        mesh.rotation.y = Math.PI / 2;
        break;
      case 'L':
        mesh.position.set(-offset, 0, 0);
        mesh.rotation.y = -Math.PI / 2;
        break;
      case 'U':
        mesh.position.set(0, offset, 0);
        mesh.rotation.x = -Math.PI / 2;
        break;
      case 'D':
        mesh.position.set(0, -offset, 0);
        mesh.rotation.x = Math.PI / 2;
        break;
      case 'F':
        mesh.position.set(0, 0, offset);
        break;
      case 'B':
        mesh.position.set(0, 0, -offset);
        mesh.rotation.y = Math.PI;
        break;
    }

    return mesh;
  }

  public rebuildCube(): void {
    this.clearCubeResources();

    const resolvedSituation = this.situationKey ? getCubeSituation(this.situationKey) : null;
    const activeFace: CubeFace | null = isCubeFace(this.highlightFace)
      ? this.highlightFace
      : (resolvedSituation?.highlightFace ?? null);

    const angles = getCameraAnglesForFace(activeFace, resolvedSituation);
    this.cubeGroup.rotation.set(angles.x, angles.y, 0);

    const skinStyle = SKIN_STYLES[this.skin];

    // Share speedcube rounded core, raised sticker, and center badge geometries across all 27 cubies
    const sharedBaseGeo = this.trackGeometry(new RoundedBoxGeometry(0.95, 0.95, 0.95, 4, 0.085));
    const sharedCoreMat = this.trackMaterial(
      new THREE.MeshPhysicalMaterial({
        color: skinStyle.coreColor,
        roughness: skinStyle.coreRoughness,
        metalness: skinStyle.coreMetalness,
        clearcoat: 0.55,
        clearcoatRoughness: 0.22,
      })
    );
    const sharedStickerGeo = this.trackGeometry(new RoundedBoxGeometry(0.81, 0.81, 0.04, 3, 0.045));
    const sharedCenterBadgeGeo = this.trackGeometry(new THREE.PlaneGeometry(0.7, 0.7));
    const offset = 0.468;

    const addSticker = (
      cubieGroup: THREE.Group,
      color: number,
      rotX: number,
      rotY: number,
      posX: number,
      posY: number,
      posZ: number,
      faceName: CubeFace,
      isCenter: boolean
    ) => {
      const isHighlighted = activeFace === faceName;
      const stickerHex = `#${color.toString(16).padStart(6, '0')}`;

      const mat = this.trackMaterial(
        new THREE.MeshPhysicalMaterial({
          color,
          roughness: skinStyle.stickerRoughness,
          metalness: 0.04,
          clearcoat: 0.92,
          clearcoatRoughness: 0.08,
          emissive: isHighlighted
            ? new THREE.Color(isCenter ? 0x38bdf8 : 0x224466)
            : skinStyle.stickerEmissiveBoost > 0
              ? new THREE.Color(color)
              : new THREE.Color(0x000000),
          emissiveIntensity: isHighlighted
            ? isCenter
              ? 0.35
              : 0.2
            : skinStyle.stickerEmissiveBoost,
        })
      );

      const sticker = new THREE.Mesh(sharedStickerGeo, mat);
      sticker.position.set(posX, posY, posZ);
      sticker.rotation.x = rotX;
      sticker.rotation.y = rotY;
      sticker.receiveShadow = true;
      sticker.userData = {
        isSticker: true,
        faceKey: faceName,
        stickerHex,
        cubieGroup,
      } satisfies StickerUserData;

      if (isCenter) {
        const badgeTexture = this.createCenterStickerTexture(faceName, isHighlighted);
        if (badgeTexture) {
          const badgeMat = this.trackMaterial(
            new THREE.MeshBasicMaterial({
              map: badgeTexture,
              transparent: true,
              depthWrite: false,
            })
          );
          const badgeMesh = new THREE.Mesh(sharedCenterBadgeGeo, badgeMat);
          badgeMesh.position.set(0, 0, 0.022);
          sticker.add(badgeMesh);
        }
      }

      cubieGroup.add(sticker);
      this.stickerMeshes.push(sticker);
    };

    const resolveColor = (x: number, y: number, z: number, face: CubeFace): number => {
      if (resolvedSituation) {
        const sitColor = resolvedSituation.getStickerColor(x, y, z, face);
        if (sitColor !== null) return sitColor;
      }
      return STANDARD_FACE_COLORS[face];
    };

    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          const cubieGroup = new THREE.Group();
          cubieGroup.position.set(x, y, z);
          cubieGroup.userData = { initialX: x, initialY: y, initialZ: z };

          const baseMesh = new THREE.Mesh(sharedBaseGeo, sharedCoreMat);
          baseMesh.castShadow = true;
          baseMesh.receiveShadow = true;
          cubieGroup.add(baseMesh);

          if (x === 1) {
            addSticker(
              cubieGroup,
              resolveColor(x, y, z, 'R'),
              0,
              Math.PI / 2,
              offset,
              0,
              0,
              'R',
              y === 0 && z === 0
            );
          }
          if (x === -1) {
            addSticker(
              cubieGroup,
              resolveColor(x, y, z, 'L'),
              0,
              -Math.PI / 2,
              -offset,
              0,
              0,
              'L',
              y === 0 && z === 0
            );
          }
          if (y === 1) {
            addSticker(
              cubieGroup,
              resolveColor(x, y, z, 'U'),
              -Math.PI / 2,
              0,
              0,
              offset,
              0,
              'U',
              x === 0 && z === 0
            );
          }
          if (y === -1) {
            addSticker(
              cubieGroup,
              resolveColor(x, y, z, 'D'),
              Math.PI / 2,
              0,
              0,
              -offset,
              0,
              'D',
              x === 0 && z === 0
            );
          }
          if (z === 1) {
            addSticker(
              cubieGroup,
              resolveColor(x, y, z, 'F'),
              0,
              0,
              0,
              0,
              offset,
              'F',
              x === 0 && y === 0
            );
          }
          if (z === -1) {
            addSticker(
              cubieGroup,
              resolveColor(x, y, z, 'B'),
              0,
              Math.PI,
              0,
              0,
              -offset,
              'B',
              x === 0 && y === 0
            );
          }

          this.cubeGroup.add(cubieGroup);
          this.cubies.push(cubieGroup);
        }
      }
    }

    if (activeFace) {
      this.highlightOverlayMesh = this.createFaceHighlightOverlay(activeFace);
      if (this.highlightOverlayMesh) {
        this.cubeGroup.add(this.highlightOverlayMesh);
      }
    }

    this.onStateChange?.(this.getFaceSnapshot());
  }

  public setAutoRotate(enabled: boolean): void {
    this.autoRotate = enabled;
  }

  public setInteractive(interactive: boolean): void {
    this.interactive = interactive;
  }

  public setEnableLayerDrag(enabled: boolean): void {
    this.enableLayerDrag = enabled;
    if (!enabled) {
      this.surfaceDrag = null;
    }
  }

  public getFaceSnapshot(): CubeFaceSnapshot {
    const createEmptyFace = (): string[][] => [
      ['#1e293b', '#1e293b', '#1e293b'],
      ['#1e293b', '#1e293b', '#1e293b'],
      ['#1e293b', '#1e293b', '#1e293b'],
    ];

    const snapshot: CubeFaceSnapshot = {
      U: createEmptyFace(),
      D: createEmptyFace(),
      F: createEmptyFace(),
      B: createEmptyFace(),
      R: createEmptyFace(),
      L: createEmptyFace(),
    };

    this.cubeGroup.updateMatrixWorld(true);
    const invCubeMatrix = this.cubeGroup.matrixWorld.clone().invert();
    const cubeWorldQuat = new THREE.Quaternion();
    this.cubeGroup.getWorldQuaternion(cubeWorldQuat);
    const invCubeQuat = cubeWorldQuat.clone().invert();

    const cubieWorldPos = new THREE.Vector3();
    const stickerWorldQuat = new THREE.Quaternion();
    const localNormal = new THREE.Vector3();

    for (const sticker of this.stickerMeshes) {
      const data = sticker.userData as StickerUserData | undefined;
      if (!data?.isSticker) continue;

      sticker.getWorldQuaternion(stickerWorldQuat);
      localNormal.set(0, 0, 1).applyQuaternion(stickerWorldQuat).applyQuaternion(invCubeQuat);
      const n = snapPrincipalNormal(localNormal);

      data.cubieGroup.getWorldPosition(cubieWorldPos);
      cubieWorldPos.applyMatrix4(invCubeMatrix);
      const pos = snapCubiePosition(cubieWorldPos);

      let face: CubeFace;
      let row: number;
      let col: number;

      if (n.y === 1) {
        face = 'U';
        row = pos.z + 1;
        col = pos.x + 1;
      } else if (n.y === -1) {
        face = 'D';
        row = 1 - pos.z;
        col = pos.x + 1;
      } else if (n.z === 1) {
        face = 'F';
        row = 1 - pos.y;
        col = pos.x + 1;
      } else if (n.z === -1) {
        face = 'B';
        row = 1 - pos.y;
        col = 1 - pos.x;
      } else if (n.x === 1) {
        face = 'R';
        row = 1 - pos.y;
        col = 1 - pos.z;
      } else {
        face = 'L';
        row = 1 - pos.y;
        col = pos.z + 1;
      }

      const targetRow = snapshot[face][row];
      if (targetRow && col >= 0 && col <= 2) {
        targetRow[col] = data.stickerHex;
      }
    }

    return snapshot;
  }

  public setHighlightFace(face: CubeFace | null): void {
    if (this.highlightFace === face) return;
    this.highlightFace = face;
    this.rebuildCube();
  }

  public setSituation(lessonIdOrKey?: string): void {
    if (this.situationKey === lessonIdOrKey) return;
    this.situationKey = lessonIdOrKey;
    this.rebuildCube();
  }

  public setSkin(skin: CubeColorScheme): void {
    if (this.skin === skin) return;
    this.skin = skin;
    this.rebuildCube();
  }

  public resize(width: number, height: number): void {
    if (this.disposed) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  public executeMove(tokenOrMove: string | ParsedMove): boolean {
    const parsed = typeof tokenOrMove === 'string' ? parseMove(tokenOrMove) : tokenOrMove;
    if (!parsed) return false;

    this.moveQueue.push({ move: parsed });
    if (!this.isRotating) {
      this.processNextMove();
    }
    return true;
  }

  public playAlgorithm(
    algorithm: string,
    onStep?: (move: ParsedMove, stepIndex: number, totalSteps: number) => void
  ): ParsedMove[] {
    const moves = parseAlgorithm(algorithm);
    if (moves.length === 0) return [];

    moves.forEach((move, idx) => {
      this.moveQueue.push({
        move,
        stepIndex: idx,
        totalSteps: moves.length,
        onStep,
      });
    });

    if (!this.isRotating) {
      this.processNextMove();
    }
    return moves;
  }

  public clearQueue(): void {
    this.moveQueue = [];
  }

  public reset(): void {
    this.clearQueue();
    this.rebuildCube();
  }

  private processNextMove(): void {
    if (this.disposed) return;
    const item = this.moveQueue.shift();
    if (!item) {
      this.isRotating = false;
      this.onQueueStateChange?.(false);
      return;
    }

    this.isRotating = true;
    this.onQueueStateChange?.(true);

    const { move } = item;
    if (item.onStep && typeof item.stepIndex === 'number' && typeof item.totalSteps === 'number') {
      item.onStep(move, item.stepIndex, item.totalSteps);
    }

    const pivot = new THREE.Group();
    this.cubeGroup.add(pivot);

    const targetCubies = this.cubies.filter((cubie) => {
      const coord = Math.round(cubie.position[move.axis]);
      return move.layers.includes(coord as -1 | 0 | 1);
    });

    for (const cubie of targetCubies) {
      pivot.attach(cubie);
    }

    const targetAngle = move.axisSign * move.quarterTurns * (Math.PI / 2);
    const duration =
      move.quarterTurns === 2 ? Math.round(this.moveDurationMs * 1.35) : this.moveDurationMs;
    const startTime = performance.now();

    const stepAnimation = (now: number) => {
      if (this.disposed) return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - (1 - progress) ** 3;

      pivot.rotation[move.axis] = targetAngle * eased;

      if (progress < 1) {
        this.moveFrameId = requestAnimationFrame(stepAnimation);
      } else {
        this.moveFrameId = 0;
        pivot.rotation[move.axis] = targetAngle;
        pivot.updateMatrixWorld(true);

        for (const cubie of targetCubies) {
          this.cubeGroup.attach(cubie);
          cubie.position.set(
            Math.round(cubie.position.x),
            Math.round(cubie.position.y),
            Math.round(cubie.position.z)
          );
          cubie.rotation.set(
            Math.round(cubie.rotation.x / (Math.PI / 2)) * (Math.PI / 2),
            Math.round(cubie.rotation.y / (Math.PI / 2)) * (Math.PI / 2),
            Math.round(cubie.rotation.z / (Math.PI / 2)) * (Math.PI / 2)
          );
          cubie.updateMatrix();
        }

        this.cubeGroup.remove(pivot);
        this.onMoveComplete?.(move);
        this.onStateChange?.(this.getFaceSnapshot());
        this.processNextMove();
      }
    };

    this.moveFrameId = requestAnimationFrame(stepAnimation);
  }

  private handlePointerDown(e: PointerEvent): void {
    if (!this.interactive) return;

    this.activePointerId = e.pointerId;
    this.previousPointer = { x: e.clientX, y: e.clientY };

    if (this.enableLayerDrag && !this.isRotating && this.stickerMeshes.length > 0) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        this.cubeGroup.updateMatrixWorld(true);
        this.raycaster.setFromCamera(this.pointerNdc, this.camera);
        const hits = this.raycaster.intersectObjects(this.stickerMeshes, false);
        const hit = hits[0];

        if (hit) {
          const hitMesh = hit.object as THREE.Mesh;
          const data = hitMesh.userData as StickerUserData | undefined;
          if (data?.isSticker) {
            const stickerWorldQuat = new THREE.Quaternion();
            hitMesh.getWorldQuaternion(stickerWorldQuat);

            const cubeWorldQuat = new THREE.Quaternion();
            this.cubeGroup.getWorldQuaternion(cubeWorldQuat);
            const invCubeQuat = cubeWorldQuat.clone().invert();

            const localNormal = new THREE.Vector3(0, 0, 1)
              .applyQuaternion(stickerWorldQuat)
              .applyQuaternion(invCubeQuat);

            this.surfaceDrag = {
              startClientX: e.clientX,
              startClientY: e.clientY,
              hitPointWorld: hit.point.clone(),
              cubieGroup: data.cubieGroup,
              faceNormal: snapPrincipalNormal(localNormal),
              cubiePosition: snapCubiePosition(data.cubieGroup.position),
            };
            this.isDragging = false;
            return;
          }
        }
      }
    }

    this.surfaceDrag = null;
    this.isDragging = true;
  }

  private handlePointerMove(e: PointerEvent): void {
    if (this.activePointerId !== null && e.pointerId !== this.activePointerId) {
      return;
    }

    if (this.surfaceDrag) {
      const dx = e.clientX - this.surfaceDrag.startClientX;
      const dy = e.clientY - this.surfaceDrag.startClientY;
      if (Math.hypot(dx, dy) < SURFACE_DRAG_THRESHOLD_PX) {
        return;
      }

      const cameraRight = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
      const cameraUp = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion);
      const worldDrag = new THREE.Vector3()
        .addScaledVector(cameraRight, dx)
        .addScaledVector(cameraUp, -dy);

      const invCubeQuat = this.cubeGroup.quaternion.clone().invert();
      const localDrag = worldDrag.applyQuaternion(invCubeQuat);

      const move = resolveMoveFromSurfaceDrag(
        this.surfaceDrag.faceNormal,
        this.surfaceDrag.cubiePosition,
        localDrag
      );

      this.surfaceDrag = null;
      this.activePointerId = null;

      if (move) {
        this.executeMove(move);
      }
      return;
    }

    if (!this.isDragging) {
      return;
    }

    const deltaX = e.clientX - this.previousPointer.x;
    const deltaY = e.clientY - this.previousPointer.y;

    this.cubeGroup.rotation.y += deltaX * 0.01;
    this.cubeGroup.rotation.x += deltaY * 0.01;

    this.previousPointer = { x: e.clientX, y: e.clientY };
  }

  private handlePointerUp(e: PointerEvent): void {
    if (this.activePointerId !== null && e.pointerId !== this.activePointerId) return;
    this.isDragging = false;
    this.surfaceDrag = null;
    this.activePointerId = null;
  }

  private handleContextLost(e: Event): void {
    e.preventDefault();
    this.onContextLost?.();
  }

  private startRenderLoop(): void {
    const animate = () => {
      if (this.disposed) return;
      this.animFrameId = requestAnimationFrame(animate);

      if (this.autoRotate && !this.isDragging && !this.surfaceDrag && !this.isRotating) {
        this.cubeGroup.rotation.y += 0.0065;
      }

      if (this.highlightOverlayMesh) {
        const mat = this.highlightOverlayMesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.78 + 0.2 * Math.sin(performance.now() * 0.005);
      }

      this.renderer.render(this.scene, this.camera);
    };
    this.animFrameId = requestAnimationFrame(animate);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = 0;
    }
    if (this.moveFrameId) {
      cancelAnimationFrame(this.moveFrameId);
      this.moveFrameId = 0;
    }

    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    window.removeEventListener('pointercancel', this.onPointerUpBound);
    dom.removeEventListener('webglcontextlost', this.onContextLostBound);

    this.clearCubeResources();
    if (this.shadowPlaneMesh) {
      this.scene.remove(this.shadowPlaneMesh);
      this.shadowPlaneMesh = null;
    }
    for (const geo of this.sceneGeometries) {
      geo.dispose();
    }
    for (const mat of this.sceneMaterials) {
      mat.dispose();
    }
    this.sceneGeometries = [];
    this.sceneMaterials = [];
    this.renderer.dispose();
    this.container.innerHTML = '';
  }
}
