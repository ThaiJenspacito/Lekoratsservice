'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Book } from '@/lib/books';
import { pickLocalized } from '@/lib/i18n/config';
import type { Locale } from '@/lib/i18n/types';
import type { BookViewAngle } from './Book3D';

interface Book3DCanvasProps {
  book: Book;
  locale: Locale;
  authorName: string;
  categoryLabel: string;
  pagesUnit: string;
  angle: BookViewAngle;
  size: 'hero' | 'detail';
  onContextLost: () => void;
}

const ANGLE_TARGET_RAD: Record<BookViewAngle, { x: number; y: number }> = {
  front: { x: 0.08, y: -0.36 },
  spine: { x: 0.04, y: 1.24 },
  back: { x: 0.08, y: 2.86 },
};

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      current = testLine;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function createLinenBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(0, y, 256, 1);
    }
    for (let x = 0; x < 256; x += 3) {
      ctx.fillStyle = x % 6 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
      ctx.fillRect(x, 0, 1, 256);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 8);
  tex.needsUpdate = true;
  return tex;
}

function createPageEdgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#EFE9DC';
    ctx.fillRect(0, 0, 128, 512);
    for (let x = 0; x < 128; x += 2) {
      const shade = 220 + ((x * 13) % 24);
      ctx.fillStyle = `rgb(${shade}, ${shade - 6}, ${shade - 16})`;
      ctx.fillRect(x, 0, 1, 512);
    }
    // Subtle outer vignette shadow
    const grad = ctx.createLinearGradient(0, 0, 128, 0);
    grad.addColorStop(0, 'rgba(30, 24, 18, 0.18)');
    grad.addColorStop(0.12, 'rgba(30, 24, 18, 0)');
    grad.addColorStop(0.88, 'rgba(30, 24, 18, 0)');
    grad.addColorStop(1, 'rgba(30, 24, 18, 0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSoftContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.5);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.28)');
    grad.addColorStop(0.38, 'rgba(15, 23, 42, 0.14)');
    grad.addColorStop(0.72, 'rgba(15, 23, 42, 0.04)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createFrontCoverTexture(
  book: Book,
  locale: Locale,
  authorName: string,
  categoryLabel: string,
  img: HTMLImageElement | null,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 768;
  const h = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = book.spineColor;
    ctx.fillRect(0, 0, w, h);

    if (img) {
      // Cover-fit image onto canvas
      const imgRatio = img.width / img.height;
      const canvasRatio = w / h;
      let drawW = w;
      let drawH = h;
      let offsetX = 0;
      let offsetY = 0;
      if (imgRatio > canvasRatio) {
        drawW = h * imgRatio;
        offsetX = (w - drawW) / 2;
      } else {
        drawH = w / imgRatio;
        offsetY = (h - drawH) / 2;
      }
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      // Measured editorial gradient scrim for crisp typography contrast
      const topScrim = ctx.createLinearGradient(0, 0, 0, 280);
      topScrim.addColorStop(0, 'rgba(11, 15, 20, 0.65)');
      topScrim.addColorStop(1, 'rgba(11, 15, 20, 0)');
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, w, 280);

      const bottomScrim = ctx.createLinearGradient(0, h * 0.48, 0, h);
      bottomScrim.addColorStop(0, 'rgba(11, 15, 20, 0)');
      bottomScrim.addColorStop(0.55, 'rgba(11, 15, 20, 0.78)');
      bottomScrim.addColorStop(1, 'rgba(11, 15, 20, 0.94)');
      ctx.fillStyle = bottomScrim;
      ctx.fillRect(0, h * 0.48, w, h * 0.52);

      // Top editorial header
      ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
      ctx.font = '600 24px Georgia, serif';
      ctx.fillText(authorName, 56, 78);

      ctx.textAlign = 'right';
      ctx.font = '500 20px monospace';
      ctx.fillStyle = 'rgba(248, 250, 252, 0.8)';
      ctx.fillText(String(book.year), w - 56, 78);
      ctx.textAlign = 'left';

      // Bottom title block
      ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
      ctx.font = '500 21px sans-serif';
      ctx.fillText(categoryLabel, 56, h - 255);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 54px Georgia, serif';
      const titleLines = wrapCanvasText(ctx, pickLocalized(book.title, locale), w - 112, 3);
      titleLines.forEach((line, i) => {
        ctx.fillText(line, 56, h - 190 + i * 64);
      });

      ctx.fillStyle = 'rgba(226, 232, 240, 0.86)';
      ctx.font = '400 22px sans-serif';
      const subLines = wrapCanvasText(ctx, pickLocalized(book.subtitle, locale), w - 112, 2);
      subLines.forEach((line, i) => {
        ctx.fillText(line, 56, h - 78 + i * 30);
      });
    } else {
      // Bespoke European linen typographic edition cover
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 42, w - 84, h - 84);

      ctx.fillStyle = book.spineTextColor;
      ctx.font = '500 24px sans-serif';
      ctx.fillText(authorName, 72, 110);

      ctx.strokeStyle = book.accentColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(72, 360);
      ctx.lineTo(w - 72, 360);
      ctx.moveTo(72, 740);
      ctx.lineTo(w - 72, 740);
      ctx.stroke();

      ctx.fillStyle = book.spineTextColor;
      ctx.font = '500 22px sans-serif';
      ctx.fillText(categoryLabel, 72, 420);

      ctx.font = '600 62px Georgia, serif';
      const titleLines = wrapCanvasText(ctx, pickLocalized(book.title, locale), w - 144, 3);
      titleLines.forEach((line, i) => {
        ctx.fillText(line, 72, 505 + i * 74);
      });

      ctx.font = '400 24px sans-serif';
      const subLines = wrapCanvasText(ctx, pickLocalized(book.subtitle, locale), w - 144, 2);
      subLines.forEach((line, i) => {
        ctx.fillText(line, 72, 810 + i * 34);
      });

      ctx.font = '400 20px monospace';
      ctx.fillText(book.publisher, 72, h - 84);
    }

    // Subtle bookbinding hinge groove along the left edge
    const hingeGrad = ctx.createLinearGradient(0, 0, 34, 0);
    hingeGrad.addColorStop(0, 'rgba(0,0,0,0.42)');
    hingeGrad.addColorStop(0.4, 'rgba(255,255,255,0.14)');
    hingeGrad.addColorStop(0.65, 'rgba(0,0,0,0.22)');
    hingeGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hingeGrad;
    ctx.fillRect(0, 0, 34, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createSpineTexture(
  book: Book,
  locale: Locale,
  authorName: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 160;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = book.spineColor;
    ctx.fillRect(0, 0, w, h);

    // Subtle gilt rules at top and bottom of spine
    ctx.fillStyle = book.accentColor;
    ctx.fillRect(18, 64, w - 36, 4);
    ctx.fillRect(18, h - 68, w - 36, 4);

    // Vertical text along spine
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = book.spineTextColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 32px Georgia, serif';
    ctx.fillText(`${authorName}  ·  ${pickLocalized(book.title, locale)}`, 0, 0, h - 180);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createBackCoverTexture(
  book: Book,
  locale: Locale,
  categoryLabel: string,
  pagesUnit: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 768;
  const h = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = book.spineColor;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, w - 96, h - 96);

    ctx.fillStyle = book.spineTextColor;
    ctx.globalAlpha = 0.78;
    ctx.font = '500 22px sans-serif';
    ctx.fillText(`${categoryLabel} · ${book.pages} ${pagesUnit}`, 84, 120);

    ctx.globalAlpha = 0.96;
    ctx.font = 'italic 36px Georgia, serif';
    const quoteLines = wrapCanvasText(
      ctx,
      pickLocalized(book.backCoverQuote, locale),
      w - 168,
      6
    );
    quoteLines.forEach((line, i) => {
      ctx.fillText(line, 84, 340 + i * 54);
    });

    ctx.fillStyle = book.accentColor;
    ctx.fillRect(84, h - 220, 120, 3);

    ctx.fillStyle = book.spineTextColor;
    ctx.globalAlpha = 0.85;
    ctx.font = '500 22px sans-serif';
    ctx.fillText(book.publisher, 84, h - 165);

    ctx.font = '400 20px monospace';
    ctx.fillText(`ISBN ${book.formats[0]?.isbn ?? ''}`, 84, h - 120);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function attachStudioEnvironment(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene
): () => void {
  const pmrem = new THREE.PMREMGenerator(gl);
  const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  pmrem.dispose();

  return () => {
    scene.environment = null;
    envTarget.dispose();
  };
}

interface HardcoverBookMeshProps {
  book: Book;
  locale: Locale;
  authorName: string;
  categoryLabel: string;
  pagesUnit: string;
  angle: BookViewAngle;
  pointerTargetRef: React.MutableRefObject<{ x: number; y: number; dragY: number; dragX: number }>;
}

function HardcoverBookMesh({
  book,
  locale,
  authorName,
  categoryLabel,
  pagesUnit,
  angle,
  pointerTargetRef,
}: HardcoverBookMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { gl, invalidate } = useThree();
  const [loadedCover, setLoadedCover] = useState<{
    src: string;
    img: HTMLImageElement;
  } | null>(null);

  useEffect(() => {
    const coverSrc = book.coverImage;
    if (!coverSrc) return;
    let cancelled = false;
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) {
        setLoadedCover({ src: coverSrc, img });
        invalidate();
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        setLoadedCover(null);
        invalidate();
      }
    };
    img.src = coverSrc;
    return () => {
      cancelled = true;
    };
  }, [book.coverImage, invalidate]);

  const loadedCoverImg =
    book.coverImage && loadedCover?.src === book.coverImage
      ? loadedCover.img
      : null;

  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const textures = useMemo(() => {
    const front = createFrontCoverTexture(
      book,
      locale,
      authorName,
      categoryLabel,
      loadedCoverImg,
      maxAnisotropy
    );
    const spine = createSpineTexture(book, locale, authorName, maxAnisotropy);
    const back = createBackCoverTexture(
      book,
      locale,
      categoryLabel,
      pagesUnit,
      maxAnisotropy
    );
    const linenBump = createLinenBumpTexture();
    const pageEdges = createPageEdgeTexture();
    const contactShadow = createSoftContactShadowTexture();

    return { front, spine, back, linenBump, pageEdges, contactShadow };
  }, [book, locale, authorName, categoryLabel, pagesUnit, loadedCoverImg, maxAnisotropy]);

  useEffect(() => {
    invalidate();
    return () => {
      textures.front.dispose();
      textures.spine.dispose();
      textures.back.dispose();
      textures.linenBump.dispose();
      textures.pageEdges.dispose();
      textures.contactShadow.dispose();
    };
  }, [textures, invalidate]);

  // Trigger render when preset angle changes
  useEffect(() => {
    pointerTargetRef.current.dragX = 0;
    pointerTargetRef.current.dragY = 0;
    invalidate();
  }, [angle, invalidate, pointerTargetRef]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const preset = ANGLE_TARGET_RAD[angle];
    const targetX = preset.x + pointerTargetRef.current.x + pointerTargetRef.current.dragX;
    const targetY = preset.y + pointerTargetRef.current.y + pointerTargetRef.current.dragY;

    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetX, 7.5, dt);
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetY, 7.5, dt);

    const diff =
      Math.abs(group.rotation.x - targetX) + Math.abs(group.rotation.y - targetY);
    if (diff > 0.0015) {
      invalidate();
    }
  });

  // Realistic European hardcover dimensions (composite 8-part book assembly)
  const bookW = 2.08;
  const bookH = 2.94;
  const boardThick = 0.045;
  const blockDepth = 0.34;
  const halfDepth = blockDepth / 2;

  return (
    <group position={[0, 0.14, 0]}>
      <group
        ref={groupRef}
        rotation={[ANGLE_TARGET_RAD.front.x, ANGLE_TARGET_RAD.front.y, 0]}
      >
        {/* 1. Front Hardcover Board */}
        <mesh position={[0, 0, halfDepth + boardThick / 2]} castShadow receiveShadow>
          <boxGeometry args={[bookW, bookH, boardThick]} />
          <meshPhysicalMaterial
            attach="material-0"
            color={book.spineColor}
            roughness={0.62}
            metalness={0.05}
          />
          <meshPhysicalMaterial
            attach="material-1"
            color={book.spineColor}
            roughness={0.62}
            metalness={0.05}
          />
          <meshPhysicalMaterial
            attach="material-2"
            color={book.spineColor}
            roughness={0.62}
            metalness={0.05}
          />
          <meshPhysicalMaterial
            attach="material-3"
            color={book.spineColor}
            roughness={0.62}
            metalness={0.05}
          />
          <meshPhysicalMaterial
            attach="material-4"
            color="#ffffff"
            map={textures.front}
            bumpMap={textures.linenBump}
            bumpScale={0.008}
            roughness={0.44}
            metalness={0.04}
            clearcoat={0.18}
            clearcoatRoughness={0.35}
          />
          <meshPhysicalMaterial
            attach="material-5"
            color="#e7e1d4"
            roughness={0.88}
            metalness={0}
          />
        </mesh>

        {/* 2. Back Hardcover Board */}
        <mesh position={[0, 0, -(halfDepth + boardThick / 2)]} castShadow receiveShadow>
          <boxGeometry args={[bookW, bookH, boardThick]} />
          <meshPhysicalMaterial
            attach="material-0"
            color={book.spineColor}
            roughness={0.62}
            metalness={0.05}
          />
          <meshPhysicalMaterial
            attach="material-1"
            color={book.spineColor}
            roughness={0.62}
            metalness={0.05}
          />
          <meshPhysicalMaterial
            attach="material-2"
            color={book.spineColor}
            roughness={0.62}
            metalness={0.05}
          />
          <meshPhysicalMaterial
            attach="material-3"
            color={book.spineColor}
            roughness={0.62}
            metalness={0.05}
          />
          <meshPhysicalMaterial
            attach="material-4"
            color="#e7e1d4"
            roughness={0.88}
            metalness={0}
          />
          <meshPhysicalMaterial
            attach="material-5"
            color="#ffffff"
            map={textures.back}
            bumpMap={textures.linenBump}
            bumpScale={0.008}
            roughness={0.55}
            metalness={0.04}
          />
        </mesh>

        {/* 3. Spine Binding Wall */}
        <mesh position={[-(bookW / 2) + 0.02, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.055, bookH, blockDepth + boardThick * 2]} />
          <meshPhysicalMaterial
            attach="material-0"
            color={book.spineColor}
            roughness={0.65}
          />
          <meshPhysicalMaterial
            attach="material-1"
            color="#ffffff"
            map={textures.spine}
            bumpMap={textures.linenBump}
            bumpScale={0.008}
            roughness={0.52}
            metalness={0.08}
          />
          <meshPhysicalMaterial attach="material-2" color={book.spineColor} roughness={0.65} />
          <meshPhysicalMaterial attach="material-3" color={book.spineColor} roughness={0.65} />
          <meshPhysicalMaterial attach="material-4" color={book.spineColor} roughness={0.65} />
          <meshPhysicalMaterial attach="material-5" color={book.spineColor} roughness={0.65} />
        </mesh>

        {/* 4. Recessed Layered Paper Page Block (Authentic Hardcover Overhang) */}
        <mesh position={[0.015, 0, 0]} receiveShadow>
          <boxGeometry args={[bookW - 0.11, bookH - 0.1, blockDepth - 0.005]} />
          <meshStandardMaterial
            color="#ffffff"
            map={textures.pageEdges}
            roughness={0.9}
            metalness={0}
          />
        </mesh>

        {/* 5. Top Headband (Cloth Bookbinding Accent) */}
        <mesh position={[-(bookW / 2) + 0.06, bookH / 2 - 0.055, 0]}>
          <boxGeometry args={[0.06, 0.03, blockDepth - 0.02]} />
          <meshStandardMaterial
            color={book.accentColor}
            roughness={0.35}
            metalness={0.45}
          />
        </mesh>

        {/* 6. Bottom Tailband */}
        <mesh position={[-(bookW / 2) + 0.06, -(bookH / 2 - 0.055), 0]}>
          <boxGeometry args={[0.06, 0.03, blockDepth - 0.02]} />
          <meshStandardMaterial
            color={book.accentColor}
            roughness={0.35}
            metalness={0.45}
          />
        </mesh>

        {/* 7. Woven Bookmark Ribbon Peeking Beneath Bottom Edge */}
        <mesh position={[0.22, -(bookH / 2 + 0.14), 0.04]} rotation={[0.08, 0, 0.06]}>
          <boxGeometry args={[0.075, 0.34, 0.008]} />
          <meshStandardMaterial
            color={book.accentColor}
            roughness={0.48}
            metalness={0.18}
          />
        </mesh>
      </group>

      {/* 8. Feathered Studio Contact Shadow Plane */}
      <mesh position={[0, -1.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 2.2]} />
        <meshBasicMaterial
          map={textures.contactShadow}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function InvalidateBridge({
  invalidateRef,
}: {
  invalidateRef: React.MutableRefObject<(() => void) | null>;
}) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidateRef.current = invalidate;
  }, [invalidate, invalidateRef]);
  return null;
}

export function Book3DCanvas({
  book,
  locale,
  authorName,
  categoryLabel,
  pagesUnit,
  angle,
  size,
  onContextLost,
}: Book3DCanvasProps) {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const pointerTargetRef = useRef({ x: 0, y: 0, dragX: 0, dragY: 0 });
  const isDraggingRef = useRef(false);
  const lastDragPosRef = useRef({ x: 0, y: 0 });
  const invalidateRef = useRef<(() => void) | null>(null);
  const disposeEnvRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      disposeEnvRef.current?.();
      disposeEnvRef.current = null;
    };
  }, []);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    isDraggingRef.current = true;
    lastDragPosRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (isDraggingRef.current) {
      const dx = e.clientX - lastDragPosRef.current.x;
      const dy = e.clientY - lastDragPosRef.current.y;
      lastDragPosRef.current = { x: e.clientX, y: e.clientY };
      pointerTargetRef.current.dragY += dx * 0.011;
      pointerTargetRef.current.dragX = THREE.MathUtils.clamp(
        pointerTargetRef.current.dragX + dy * 0.007,
        -0.5,
        0.5
      );
      invalidateRef.current?.();
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    pointerTargetRef.current.y = relX * 0.42;
    pointerTargetRef.current.x = -relY * 0.24;
    invalidateRef.current?.();
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture already released
      }
    }
  }

  function handlePointerLeave() {
    if (!isDraggingRef.current) {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
      invalidateRef.current?.();
    }
  }

  const heightClass = size === 'hero' ? 'h-[390px] w-full max-w-[360px]' : 'h-[430px] w-full max-w-[400px]';

  return (
    <div
      data-testid="book3d-webgl-stage"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      className={`${heightClass} relative cursor-grab active:cursor-grabbing touch-none select-none`}
    >
      <Canvas
        frameloop="demand"
        dpr={isSoftwareGl ? 1 : [1, 2]}
        shadows={!isSoftwareGl}
        camera={{ position: [0, 0.08, 5.4], fov: 36 }}
        gl={{
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl, scene }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          disposeEnvRef.current = attachStudioEnvironment(gl, scene);
          const dom = gl.domElement;
          dom.addEventListener(
            'webglcontextlost',
            (evt) => {
              evt.preventDefault();
              onContextLost();
            },
            false
          );
        }}
      >
        <InvalidateBridge invalidateRef={invalidateRef} />

        {/* Three-Point Warm/Cool Editorial Studio Lighting Rig */}
        <hemisphereLight args={['#dbeafe', '#cbd5e1', 0.85]} />
        <directionalLight
          position={[3.6, 4.8, 4.4]}
          intensity={1.55}
          color="#fff7ed"
          castShadow={!isSoftwareGl}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
        />
        <directionalLight
          position={[-4.2, 1.5, -2.5]}
          intensity={0.75}
          color="#bfdbfe"
        />

        <HardcoverBookMesh
          book={book}
          locale={locale}
          authorName={authorName}
          categoryLabel={categoryLabel}
          pagesUnit={pagesUnit}
          angle={angle}
          pointerTargetRef={pointerTargetRef}
        />
      </Canvas>
    </div>
  );
}
