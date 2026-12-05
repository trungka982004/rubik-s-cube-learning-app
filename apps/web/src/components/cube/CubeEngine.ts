import {
  type CubeColorScheme,
  type CubeFace,
  type CubeSituation,
  type ParsedMove,
  STANDARD_FACE_COLORS,
  getCubeSituation,
  parseAlgorithm,
  parseMove,
} from '@cubilingo/shared';
import * as THREE from 'three';

export interface CubeEngineOptions {
  container: HTMLElement;
  interactive?: boolean;
  autoRotate?: boolean;
  highlightFace?: CubeFace | null;
  lessonId?: string;
  situation?: string;
  skin?: CubeColorScheme;
  moveDurationMs?: number;
  onMoveComplete?: (move: ParsedMove) => void;
  onQueueStateChange?: (isAnimating: boolean) => void;
  onContextLost?: () => void;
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

function isCubeFace(value: string | null | undefined): value is CubeFace {
  return Boolean(value && ALL_FACES.includes(value as CubeFace));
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
  private highlightOverlayMesh: THREE.Mesh | null = null;
  private disposableGeometries: THREE.BufferGeometry[] = [];
  private disposableMaterials: THREE.Material[] = [];
  private disposableTextures: THREE.Texture[] = [];

  private interactive: boolean;
  private autoRotate: boolean;
  private highlightFace: CubeFace | null;
  private situationKey?: string;
  private skin: CubeColorScheme;
  private moveDurationMs: number;

  private onMoveComplete?: (move: ParsedMove) => void;
  private onQueueStateChange?: (isAnimating: boolean) => void;
  private onContextLost?: () => void;

  private isDragging = false;
  private activePointerId: number | null = null;
  private previousPointer = { x: 0, y: 0 };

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
    this.autoRotate = options.autoRotate ?? false;
    this.highlightFace = options.highlightFace ?? null;
    this.situationKey = options.lessonId ?? options.situation;
    this.skin = options.skin ?? 'standard';
    this.moveDurationMs = options.moveDurationMs ?? 220;
    this.onMoveComplete = options.onMoveComplete;
    this.onQueueStateChange = options.onQueueStateChange;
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
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.touchAction = 'none';

    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight1.position.set(8, 12, 10);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xffffff, 0.35);
    dirLight2.position.set(-8, -8, -8);
    this.scene.add(dirLight2);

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
    this.highlightOverlayMesh = null;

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
    bgColorHex: number,
    isHighlighted: boolean
  ): THREE.CanvasTexture | null {
    if (typeof document === 'undefined') return null;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const hexStr = `#${bgColorHex.toString(16).padStart(6, '0')}`;
    ctx.fillStyle = hexStr;
    ctx.fillRect(0, 0, 256, 256);

    ctx.lineWidth = 14;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.strokeRect(7, 7, 242, 242);

    if (isHighlighted) {
      ctx.lineWidth = 24;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeRect(12, 12, 232, 232);

      ctx.lineWidth = 14;
      ctx.strokeStyle = '#FDE047';
      ctx.strokeRect(22, 22, 212, 212);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.beginPath();
      ctx.arc(128, 128, 92, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 9;
      ctx.strokeStyle = '#FDE047';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 120px Rubik, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(faceName, 128, 134);
    } else {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.beginPath();
      ctx.arc(128, 128, 72, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 86px Rubik, sans-serif';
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

    // Share base core & sticker geometries across all 27 cubies for optimal GPU memory
    const sharedBaseGeo = this.trackGeometry(new THREE.BoxGeometry(0.96, 0.96, 0.96));
    const sharedCoreMat = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: skinStyle.coreColor,
        roughness: skinStyle.coreRoughness,
        metalness: skinStyle.coreMetalness,
      })
    );
    const sharedStickerGeo = this.trackGeometry(new THREE.PlaneGeometry(0.84, 0.84));
    const offset = 0.485;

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
      let mat: THREE.MeshStandardMaterial;

      if (isCenter) {
        const texture = this.createCenterStickerTexture(faceName, color, isHighlighted);
        mat = this.trackMaterial(
          new THREE.MeshStandardMaterial({
            map: texture ?? undefined,
            color,
            roughness: skinStyle.stickerRoughness,
            metalness: 0.05,
            side: THREE.DoubleSide,
            emissive: isHighlighted
              ? new THREE.Color(0x38bdf8)
              : skinStyle.stickerEmissiveBoost > 0
                ? new THREE.Color(color)
                : new THREE.Color(0x000000),
            emissiveIntensity: isHighlighted ? 0.35 : skinStyle.stickerEmissiveBoost,
          })
        );
      } else {
        mat = this.trackMaterial(
          new THREE.MeshStandardMaterial({
            color,
            roughness: skinStyle.stickerRoughness,
            metalness: 0.05,
            side: THREE.DoubleSide,
            emissive: isHighlighted
              ? new THREE.Color(0x224466)
              : skinStyle.stickerEmissiveBoost > 0
                ? new THREE.Color(color)
                : new THREE.Color(0x000000),
            emissiveIntensity: isHighlighted ? 0.2 : skinStyle.stickerEmissiveBoost,
          })
        );
      }

      const sticker = new THREE.Mesh(sharedStickerGeo, mat);
      sticker.position.set(posX, posY, posZ);
      sticker.rotation.x = rotX;
      sticker.rotation.y = rotY;
      cubieGroup.add(sticker);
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
  }

  public setAutoRotate(enabled: boolean): void {
    this.autoRotate = enabled;
  }

  public setInteractive(interactive: boolean): void {
    this.interactive = interactive;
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
        this.processNextMove();
      }
    };

    this.moveFrameId = requestAnimationFrame(stepAnimation);
  }

  private handlePointerDown(e: PointerEvent): void {
    if (!this.interactive) return;
    this.isDragging = true;
    this.activePointerId = e.pointerId;
    this.previousPointer = { x: e.clientX, y: e.clientY };
  }

  private handlePointerMove(e: PointerEvent): void {
    if (
      !this.isDragging ||
      (this.activePointerId !== null && e.pointerId !== this.activePointerId)
    ) {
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

      if (this.autoRotate && !this.isDragging && !this.isRotating) {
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
    this.renderer.dispose();
    this.container.innerHTML = '';
  }
}
