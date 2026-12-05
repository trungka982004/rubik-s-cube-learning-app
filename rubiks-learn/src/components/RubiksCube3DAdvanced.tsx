import * as React from 'react';
import { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import * as THREE from 'three';
import { getCubeSituation, CubeSituation } from '../utils/cubeSituations';

interface RubiksCube3DAdvancedProps {
  size?: number;
  interactive?: boolean;
  onMove?: (move: string) => void;
  onScrambleGenerated?: (recipe: string[]) => void;
  autoRotateInitial?: boolean;
  bareMode?: boolean;
  canvasBgColor?: string;
  containerStyle?: any;
  highlightFace?: 'R' | 'L' | 'U' | 'D' | 'F' | 'B' | string | null;
  lessonId?: string;
  situation?: string;
  customStickerColors?: (
    x: number,
    y: number,
    z: number,
    face: 'R' | 'L' | 'U' | 'D' | 'F' | 'B'
  ) => number | null;
}

export const RubiksCube3DAdvanced: React.FC<RubiksCube3DAdvancedProps> = ({
  size = 260,
  interactive = true,
  onMove,
  onScrambleGenerated,
  autoRotateInitial = false,
  bareMode = false,
  canvasBgColor,
  containerStyle,
  highlightFace = null,
  lessonId,
  situation,
  customStickerColors,
}: RubiksCube3DAdvancedProps) => {
  const containerRef = useRef<View>(null);
  const [autoRotate, setAutoRotate] = useState(autoRotateInitial);
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentRecipe, setCurrentRecipe] = useState<string[]>([]);
  const animationQueueRef = useRef<string[]>([]);
  const isRotatingRef = useRef(false);

  // Store Three.js references
  const threeRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    cubeGroup: THREE.Group;
    cubies: THREE.Group[];
    animId: number;
    isDragging: boolean;
    previousMousePosition: { x: number; y: number };
    highlightOverlayMesh: THREE.Mesh | null;
  } | null>(null);

  // Rubik's Colors
  const COLORS = {
    right: 0xdc2626,  // Red (+X) -> R
    left: 0xea580c,   // Orange (-X) -> L
    top: 0xffffff,    // White (+Y) -> U
    bottom: 0xfacc15, // Yellow (-Y) -> D
    front: 0x16a34a,  // Green (+Z) -> F
    back: 0x2563eb,   // Blue (-Z) -> B
  };

  // ── Helper to create crisp CanvasTexture for center sticker letter ──
  const createCenterStickerTexture = (
    faceName: 'R' | 'L' | 'U' | 'D' | 'F' | 'B',
    bgColorHex: number,
    isHighlighted: boolean
  ) => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const hexStr = '#' + bgColorHex.toString(16).padStart(6, '0');
    ctx.fillStyle = hexStr;
    ctx.fillRect(0, 0, 256, 256);

    // Sticker boundary
    ctx.lineWidth = 14;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.strokeRect(7, 7, 242, 242);

    if (isHighlighted) {
      // Vivid Neon Glowing Highlight for Target Face
      ctx.lineWidth = 24;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeRect(12, 12, 232, 232);

      ctx.lineWidth = 14;
      ctx.strokeStyle = '#FDE047';
      ctx.strokeRect(22, 22, 212, 212);

      // Inner circular badge with intense glow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.beginPath();
      ctx.arc(128, 128, 92, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 9;
      ctx.strokeStyle = '#FDE047';
      ctx.stroke();

      // Bold, clean letter
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 120px Rubik, Nunito, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(faceName, 128, 134);
    } else {
      // Normal center badge
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.beginPath();
      ctx.arc(128, 128, 72, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 86px Rubik, Nunito, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(faceName, 128, 132);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  };

  // ── Helper to create 3D Full-Face Holographic Highlight Frame ──
  const createFaceHighlightOverlay = (face: 'R' | 'L' | 'U' | 'D' | 'F' | 'B') => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.clearRect(0, 0, 512, 512);

    // Glowing transparent neon sheen
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.fillRect(16, 16, 480, 480);

    // Glowing border outline
    ctx.lineWidth = 26;
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeRect(16, 16, 480, 480);

    ctx.lineWidth = 14;
    ctx.strokeStyle = '#38BDF8';
    ctx.strokeRect(28, 28, 456, 456);

    // 4 Corner Brackets for high-tech holographic aim target feel
    const cornerLen = 90;
    ctx.lineWidth = 20;
    ctx.strokeStyle = '#FDE047';

    // Top-left
    ctx.beginPath();
    ctx.moveTo(12, 12 + cornerLen);
    ctx.lineTo(12, 12);
    ctx.lineTo(12 + cornerLen, 12);
    ctx.stroke();

    // Top-right
    ctx.beginPath();
    ctx.moveTo(500 - cornerLen, 12);
    ctx.lineTo(500, 12);
    ctx.lineTo(500, 12 + cornerLen);
    ctx.stroke();

    // Bottom-left
    ctx.beginPath();
    ctx.moveTo(12, 500 - cornerLen);
    ctx.lineTo(12, 500);
    ctx.lineTo(12 + cornerLen, 500);
    ctx.stroke();

    // Bottom-right
    ctx.beginPath();
    ctx.moveTo(500 - cornerLen, 500);
    ctx.lineTo(500, 500);
    ctx.lineTo(500, 500 - cornerLen);
    ctx.stroke();

    // Header badge pill on face
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.roundRect(146, 22, 220, 52, 14);
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.font = '900 30px Rubik, Nunito, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`MẶT ${face}`, 256, 49);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    const geo = new THREE.PlaneGeometry(2.98, 2.98);
    const mat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geo, mat);
    const offset = 1.53; // Slightly in front of cubie faces

    if (face === 'R') {
      mesh.position.set(offset, 0, 0);
      mesh.rotation.y = Math.PI / 2;
    } else if (face === 'L') {
      mesh.position.set(-offset, 0, 0);
      mesh.rotation.y = -Math.PI / 2;
    } else if (face === 'U') {
      mesh.position.set(0, offset, 0);
      mesh.rotation.x = -Math.PI / 2;
    } else if (face === 'D') {
      mesh.position.set(0, -offset, 0);
      mesh.rotation.x = Math.PI / 2;
    } else if (face === 'F') {
      mesh.position.set(0, 0, offset);
    } else if (face === 'B') {
      mesh.position.set(0, 0, -offset);
      mesh.rotation.y = Math.PI;
    }

    return mesh;
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || !containerRef.current) return;

    const container = containerRef.current as unknown as HTMLElement;
    container.innerHTML = ''; // Clean container

    const width = size;
    const height = size;

    // 1. Scene
    const scene = new THREE.Scene();

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
    camera.position.set(4.5, 4.2, 5.8);
    camera.lookAt(0, 0, 0);

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight1.position.set(8, 12, 10);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xffffff, 0.35);
    dirLight2.position.set(-8, -8, -8);
    scene.add(dirLight2);

    // 5. Main Cube Group
    const cubeGroup = new THREE.Group();

    // Resolve educational Cube Situation if provided (synchronizes cube with question situation)
    const resolvedSituation: CubeSituation | null =
      lessonId || situation ? getCubeSituation(lessonId || situation) : null;

    // Orientation tailored to highlighted face or situation default so learner sees it immediately!
    const activeFace = (highlightFace || resolvedSituation?.highlightFace || '').toUpperCase();
    if (activeFace === 'R') {
      cubeGroup.rotation.x = 0.32;
      cubeGroup.rotation.y = -Math.PI / 3; // Face R prominently front-right
    } else if (activeFace === 'L') {
      cubeGroup.rotation.x = 0.32;
      cubeGroup.rotation.y = Math.PI / 3; // Face L front-left
    } else if (activeFace === 'U') {
      cubeGroup.rotation.x = 0.82;
      cubeGroup.rotation.y = -0.32; // Face U tilted toward camera
    } else if (activeFace === 'D') {
      cubeGroup.rotation.x = -0.82;
      cubeGroup.rotation.y = -0.32; // Face D tilted toward camera
    } else if (activeFace === 'F') {
      cubeGroup.rotation.x = 0.22;
      cubeGroup.rotation.y = -0.15; // Face F in front
    } else if (activeFace === 'B') {
      cubeGroup.rotation.x = 0.22;
      cubeGroup.rotation.y = Math.PI - 0.15; // Face B in front
    } else if (resolvedSituation?.defaultCameraAngles) {
      cubeGroup.rotation.x = resolvedSituation.defaultCameraAngles.x;
      cubeGroup.rotation.y = resolvedSituation.defaultCameraAngles.y;
    } else {
      cubeGroup.rotation.x = 0.45;
      cubeGroup.rotation.y = -0.55;
    }

    scene.add(cubeGroup);

    // Helper to create a 1x1x1 cubie with black core and inset colored face stickers
    const createCubie = (x: number, y: number, z: number) => {
      const cubieGroup = new THREE.Group();
      cubieGroup.position.set(x, y, z);

      // Core black cubie
      const baseGeo = new THREE.BoxGeometry(0.96, 0.96, 0.96);
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x111827,
        roughness: 0.4,
        metalness: 0.1,
      });
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      cubieGroup.add(baseMesh);

      // Sticker plane
      const stickerGeo = new THREE.PlaneGeometry(0.84, 0.84);

      const addSticker = (
        color: number,
        rotX: number,
        rotY: number,
        posX: number,
        posY: number,
        posZ: number,
        faceName: 'R' | 'L' | 'U' | 'D' | 'F' | 'B',
        isCenter: boolean
      ) => {
        const isHighlighted = activeFace === faceName;
        let mat: THREE.Material;

        if (isCenter) {
          const texture = createCenterStickerTexture(faceName, color, isHighlighted);
          mat = new THREE.MeshStandardMaterial({
            map: texture || undefined,
            color: color,
            roughness: 0.15,
            metalness: 0.05,
            side: THREE.DoubleSide,
            emissive: isHighlighted ? new THREE.Color(0x38bdf8) : new THREE.Color(0x000000),
            emissiveIntensity: isHighlighted ? 0.35 : 0,
          });
        } else {
          mat = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.15,
            metalness: 0.05,
            side: THREE.DoubleSide,
            emissive: isHighlighted ? new THREE.Color(0x224466) : new THREE.Color(0x000000),
            emissiveIntensity: isHighlighted ? 0.2 : 0,
          });
        }

        const sticker = new THREE.Mesh(stickerGeo, mat);
        sticker.position.set(posX, posY, posZ);
        sticker.rotation.x = rotX;
        sticker.rotation.y = rotY;
        cubieGroup.add(sticker);
      };

      const getStickerColor = (
        baseColor: number,
        faceName: 'R' | 'L' | 'U' | 'D' | 'F' | 'B'
      ) => {
        if (customStickerColors) {
          const custom = customStickerColors(x, y, z, faceName);
          if (custom !== null) return custom;
        }
        if (resolvedSituation) {
          const situationColor = resolvedSituation.getStickerColor(x, y, z, faceName);
          if (situationColor !== null) return situationColor;
        }
        return baseColor;
      };

      const offset = 0.485; // Slightly above cubie face

      if (x === 1) addSticker(getStickerColor(COLORS.right, 'R'), 0, Math.PI / 2, offset, 0, 0, 'R', y === 0 && z === 0);
      if (x === -1) addSticker(getStickerColor(COLORS.left, 'L'), 0, -Math.PI / 2, -offset, 0, 0, 'L', y === 0 && z === 0);
      if (y === 1) addSticker(getStickerColor(COLORS.top, 'U'), -Math.PI / 2, 0, 0, offset, 0, 'U', x === 0 && z === 0);
      if (y === -1) addSticker(getStickerColor(COLORS.bottom, 'D'), Math.PI / 2, 0, 0, -offset, 0, 'D', x === 0 && z === 0);
      if (z === 1) addSticker(getStickerColor(COLORS.front, 'F'), 0, 0, 0, 0, offset, 'F', x === 0 && y === 0);
      if (z === -1) addSticker(getStickerColor(COLORS.back, 'B'), 0, Math.PI, 0, 0, -offset, 'B', x === 0 && y === 0);

      return cubieGroup;
    };

    // Build 3x3x3 Rubik's Cube
    const cubies: THREE.Group[] = [];
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          const cubie = createCubie(x, y, z);
          cubie.userData = { initialX: x, initialY: y, initialZ: z };
          cubeGroup.add(cubie);
          cubies.push(cubie);
        }
      }
    }

    // Attach 3D Full-Face Holographic Highlight Frame if specified
    let highlightOverlayMesh: THREE.Mesh | null = null;
    if (activeFace && ['R', 'L', 'U', 'D', 'F', 'B'].includes(activeFace)) {
      highlightOverlayMesh = createFaceHighlightOverlay(activeFace as any);
      if (highlightOverlayMesh) {
        cubeGroup.add(highlightOverlayMesh);
      }
    }

    // 6. Orbit Rotation Handler (Mouse / Touch)
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    const domElement = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      cubeGroup.rotation.y += deltaX * 0.01;
      cubeGroup.rotation.x += deltaY * 0.01;

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // 7. Animation Loop
    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (autoRotate && !isDragging && !isRotatingRef.current) {
        cubeGroup.rotation.y += 0.007;
      }

      // Breathing / Pulsing animation for highlighted face overlay
      if (highlightOverlayMesh) {
        const t = Date.now() * 0.005;
        (highlightOverlayMesh.material as THREE.MeshBasicMaterial).opacity = 0.8 + 0.2 * Math.sin(t);
      }

      renderer.render(scene, camera);
    };
    animate();

    threeRef.current = {
      scene,
      camera,
      renderer,
      cubeGroup,
      cubies,
      animId,
      isDragging,
      previousMousePosition,
      highlightOverlayMesh,
    };

    // Cleanup
    return () => {
      cancelAnimationFrame(animId);
      domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [size, interactive, highlightFace, lessonId, situation]);

  // Execute Layer Rotation Animation
  const rotateFace = (face: string) => {
    if (!threeRef.current || isRotatingRef.current) return;
    isRotatingRef.current = true;
    setIsAnimating(true);

    const { cubeGroup, cubies } = threeRef.current;
    
    // Create temporary pivot attached directly inside cubeGroup
    const pivot = new THREE.Group();
    cubeGroup.add(pivot);

    const targetCubies: THREE.Group[] = [];
    let axis: 'x' | 'y' | 'z' = 'y';
    let angle = -Math.PI / 2;

    const EPSILON = 0.5;

    // Filter target layer cubies by local position
    cubies.forEach((cubie) => {
      if (face === 'U' && cubie.position.y > EPSILON) targetCubies.push(cubie), (axis = 'y'), (angle = -Math.PI / 2);
      if (face === 'D' && cubie.position.y < -EPSILON) targetCubies.push(cubie), (axis = 'y'), (angle = Math.PI / 2);
      if (face === 'R' && cubie.position.x > EPSILON) targetCubies.push(cubie), (axis = 'x'), (angle = -Math.PI / 2);
      if (face === 'L' && cubie.position.x < -EPSILON) targetCubies.push(cubie), (axis = 'x'), (angle = Math.PI / 2);
      if (face === 'F' && cubie.position.z > EPSILON) targetCubies.push(cubie), (axis = 'z'), (angle = -Math.PI / 2);
      if (face === 'B' && cubie.position.z < -EPSILON) targetCubies.push(cubie), (axis = 'z'), (angle = Math.PI / 2);
    });

    targetCubies.forEach((cubie) => pivot.attach(cubie));

    const duration = 220; // ms
    const startTime = performance.now();

    const animateRotation = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);

      pivot.rotation[axis] = angle * easeProgress;

      if (progress < 1) {
        requestAnimationFrame(animateRotation);
      } else {
        pivot.updateMatrixWorld();
        targetCubies.forEach((cubie) => {
          cubeGroup.attach(cubie);
          // Snap position and rotation to exact integer / 90-degree steps
          cubie.position.x = Math.round(cubie.position.x);
          cubie.position.y = Math.round(cubie.position.y);
          cubie.position.z = Math.round(cubie.position.z);

          cubie.rotation.x = Math.round(cubie.rotation.x / (Math.PI / 2)) * (Math.PI / 2);
          cubie.rotation.y = Math.round(cubie.rotation.y / (Math.PI / 2)) * (Math.PI / 2);
          cubie.rotation.z = Math.round(cubie.rotation.z / (Math.PI / 2)) * (Math.PI / 2);
        });

        cubeGroup.remove(pivot);
        isRotatingRef.current = false;
        setIsAnimating(false);

        if (onMove) onMove(face);

        if (animationQueueRef.current.length > 0) {
          const nextMove = animationQueueRef.current.shift();
          if (nextMove) rotateFace(nextMove);
        }
      }
    };

    requestAnimationFrame(animateRotation);
  };

  // Scramble sequence generator
  const handleScramble = () => {
    if (isRotatingRef.current) return;

    const FACES = ['U', 'D', 'L', 'R', 'F', 'B'];
    const MODIFIERS = ['', "'", '2'];
    const displayRecipe: string[] = [];
    const executionSequence: string[] = [];
    let lastFace = '';

    for (let i = 0; i < 10; i++) {
      let face = FACES[Math.floor(Math.random() * FACES.length)];
      while (face === lastFace) {
        face = FACES[Math.floor(Math.random() * FACES.length)];
      }
      lastFace = face;
      const mod = MODIFIERS[Math.floor(Math.random() * MODIFIERS.length)];
      displayRecipe.push(`${face}${mod}`);

      if (mod === '') {
        executionSequence.push(face);
      } else if (mod === "'") {
        executionSequence.push(face, face, face);
      } else if (mod === '2') {
        executionSequence.push(face, face);
      }
    }

    setCurrentRecipe(displayRecipe);
    if (onScrambleGenerated) {
      onScrambleGenerated(displayRecipe);
    }

    const firstMove = executionSequence.shift();
    animationQueueRef.current = executionSequence;
    if (firstMove) rotateFace(firstMove);
  };

  // Reset orientation
  const handleReset = () => {
    if (!threeRef.current) return;
    const { cubeGroup, cubies } = threeRef.current;
    
    const activeFace = (highlightFace || '').toUpperCase();
    if (activeFace === 'R') {
      cubeGroup.rotation.set(0.32, -Math.PI / 3, 0);
    } else if (activeFace === 'L') {
      cubeGroup.rotation.set(0.32, Math.PI / 3, 0);
    } else if (activeFace === 'U') {
      cubeGroup.rotation.set(0.82, -0.32, 0);
    } else if (activeFace === 'D') {
      cubeGroup.rotation.set(-0.82, -0.32, 0);
    } else if (activeFace === 'F') {
      cubeGroup.rotation.set(0.22, -0.15, 0);
    } else if (activeFace === 'B') {
      cubeGroup.rotation.set(0.22, Math.PI - 0.15, 0);
    } else {
      cubeGroup.rotation.set(0.45, -0.55, 0);
    }

    animationQueueRef.current = [];
    isRotatingRef.current = false;
    setIsAnimating(false);

    cubies.forEach((cubie) => {
      const initX = cubie.userData.initialX;
      const initY = cubie.userData.initialY;
      const initZ = cubie.userData.initialZ;
      cubie.position.set(initX, initY, initZ);
      cubie.rotation.set(0, 0, 0);
    });
  };

  if (bareMode) {
    return (
      <View
        style={[
          styles.canvasWrapper,
          {
            width: size,
            height: size,
            backgroundColor: canvasBgColor !== undefined ? canvasBgColor : 'transparent',
          },
          containerStyle,
        ]}
      >
        <View ref={containerRef} style={{ width: size, height: size }} />
      </View>
    );
  }

  return (
    <View style={styles.outerCard}>
      {/* 3D Canvas Container */}
      <View style={[styles.canvasWrapper, { width: size, height: size, backgroundColor: canvasBgColor || '#0f172a' }]}>
        <View ref={containerRef} style={{ width: size, height: size }} />
      </View>

      {/* Control Action Buttons */}
      {interactive && (
        <View style={styles.controlsContainer}>
          {/* Quick Action Bar */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.scrambleBtn]}
              onPress={handleScramble}
              disabled={isAnimating}
            >
              <Text style={styles.actionBtnText}>🔀 Scramble</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, styles.toggleBtn]}
              onPress={() => setAutoRotate(!autoRotate)}
            >
              <Text style={styles.actionBtnText}>
                {autoRotate ? '⏸️ Tạm Dừng' : '🔄 Tự Xoay'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, styles.resetBtn]}
              onPress={handleReset}
            >
              <Text style={styles.actionBtnText}>↩️ Đặt Lại</Text>
            </TouchableOpacity>
          </View>

          {/* Manual Turn Buttons */}
          <View style={styles.movesLabelRow}>
            <Text style={styles.movesHintText}>Xoay Tầng Khối Rubik:</Text>
          </View>
          <View style={styles.movesRow}>
            {['U', 'D', 'L', 'R', 'F', 'B'].map((face) => {
              const isFaceHighlighted =
                typeof highlightFace === 'string' &&
                highlightFace.toUpperCase() === face;
              return (
                <TouchableOpacity
                  key={face}
                  style={[
                    styles.moveBtn,
                    isFaceHighlighted && styles.moveBtnHighlighted,
                  ]}
                  onPress={() => rotateFace(face)}
                  disabled={isAnimating}
                >
                  <Text
                    style={[
                      styles.moveBtnText,
                      isFaceHighlighted && styles.moveBtnTextHighlighted,
                    ]}
                  >
                    {face}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Scramble Recipe Display */}
          {currentRecipe.length > 0 && (
            <View style={styles.recipeBoxContainer}>
              <View style={styles.recipeTitleRow}>
                <Text style={styles.recipeTitleLabel}>📜 BƯỚC ĐI XÁO TRỘN ({currentRecipe.length} BƯỚC)</Text>
              </View>
              <View style={styles.recipePillsRow}>
                {currentRecipe.map((step, idx) => (
                  <View key={idx} style={styles.recipePill}>
                    <Text style={styles.recipePillText}>{step}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <Text style={styles.dragHintText}>💡 Giữ chuột / ngón tay trên khối để xoay góc nhìn 3D</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  outerCard: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 16,
    marginVertical: 12,
  },
  canvasWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  controlsContainer: {
    width: '100%',
    marginTop: 16,
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    justifyContent: 'center',
    marginBottom: 16,
  },
  actionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderBottomWidth: 3,
    alignItems: 'center',
  },
  scrambleBtn: {
    backgroundColor: '#0284c7',
    borderBottomColor: '#0369a1',
  },
  toggleBtn: {
    backgroundColor: '#475569',
    borderBottomColor: '#334155',
  },
  resetBtn: {
    backgroundColor: '#ef4444',
    borderBottomColor: '#dc2626',
  },
  actionBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  movesLabelRow: {
    width: '100%',
    marginBottom: 6,
  },
  movesHintText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  movesRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    justifyContent: 'center',
    marginBottom: 12,
  },
  moveBtn: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderBottomWidth: 3,
    borderBottomColor: '#94a3b8',
    alignItems: 'center',
  },
  moveBtnHighlighted: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderBottomColor: '#D97706',
    transform: [{ scale: 1.05 }],
  },
  moveBtnText: {
    fontFamily: 'monospace',
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  moveBtnTextHighlighted: {
    color: '#D97706',
  },
  recipeBoxContainer: {
    width: '100%',
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 10,
    marginBottom: 10,
  },
  recipeTitleRow: {
    marginBottom: 6,
  },
  recipeTitleLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
  },
  recipePillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  recipePill: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  recipePillText: {
    color: '#ffffff',
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: '700',
  },
  dragHintText: {
    fontSize: 12,
    color: '#94a3b8',
    fontStyle: 'italic',
    marginTop: 4,
  },
});

export default RubiksCube3DAdvanced;
