import React, { useEffect, useRef, useState } from 'react';

interface MyceliumOpeningOverlayProps {
  visible: boolean;
  onFinish: () => void;
}

interface BundleIntro {
  resize: () => void;
  draw: (elapsed: number, phase: number) => void;
  stats?: () => { primitives?: number };
  dispose?: () => void;
}

export const MyceliumOpeningOverlay: React.FC<MyceliumOpeningOverlayProps> = ({
  visible,
  onFinish,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dissolving, setDissolving] = useState(false);
  const [rippleOrigin, setRippleOrigin] = useState<{ x: number; y: number } | null>(null);
  const [readyToTap, setReadyToTap] = useState(false);
  const finishedRef = useRef(false);

  useEffect(() => {
    if (!visible) return undefined;
    finishedRef.current = false;
    setDissolving(false);
    setRippleOrigin(null);
    setReadyToTap(false);

    const out = canvasRef.current;
    if (!out) return undefined;
    const ctx = out.getContext('2d', { alpha: false });
    if (!ctx) return undefined;

    let cancelled = false;
    let rafId = 0;
    let intro: BundleIntro | null = null;
    const paper = document.createElement('canvas');
    let useFallback = false;

    const syncSize = () => {
      const rect = out.parentElement?.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.round((rect?.width || window.innerWidth) * dpr));
      const h = Math.max(280, Math.round((rect?.height || 620) * dpr));
      out.width = w;
      out.height = h;
      if (intro) {
        try {
          intro.resize();
        } catch {
          // ignore resize errors
        }
      }
    };

    // Fallback procedural organic mycelium branches if WebGL2/bundle unavailable
    const branches: Array<{ x: number; y: number; angle: number; speed: number; width: number; depth: number; life: number }> = [];
    const initFallback = () => {
      useFallback = true;
      branches.length = 0;
      const cx = out.width * 0.5;
      const cy = out.height * 0.5;
      ctx.fillStyle = '#faf9f5';
      ctx.fillRect(0, 0, out.width, out.height);
      for (let i = 0; i < 16; i += 1) {
        const ang = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
        branches.push({
          x: cx + Math.cos(ang) * 8,
          y: cy + Math.sin(ang) * 8,
          angle: ang,
          speed: 1.4 + Math.random() * 1.4,
          width: 1.6 + Math.random() * 0.8,
          depth: 0,
          life: 160 + Math.random() * 180,
        });
      }
      setReadyToTap(true);
    };

    const stepFallback = () => {
      const nextBranches: typeof branches = [];
      for (const b of branches) {
        if (b.life <= 0) continue;
        const nx = b.x + Math.cos(b.angle) * b.speed * 2;
        const ny = b.y + Math.sin(b.angle) * b.speed * 2;
        ctx.strokeStyle = `rgba(62, 92, 74, ${Math.max(0.08, Math.min(0.45, b.life / 280))})`;
        ctx.lineWidth = b.width;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        b.x = nx;
        b.y = ny;
        b.angle += (Math.random() - 0.5) * 0.24;
        b.life -= 1;
        b.width = Math.max(0.35, b.width * 0.994);
        if (b.depth < 3 && branches.length + nextBranches.length < 180 && Math.random() < 0.025) {
          nextBranches.push({
            x: b.x,
            y: b.y,
            angle: b.angle + (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.45),
            speed: b.speed * 0.88,
            width: Math.max(0.4, b.width * 0.72),
            depth: b.depth + 1,
            life: b.life * 0.75,
          });
        }
      }
      if (nextBranches.length) branches.push(...nextBranches);
    };

    syncSize();
    window.addEventListener('resize', syncSize);

    let elapsed = 0;
    let lastTs: number | null = null;
    let inkDetected = false;

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = lastTs === null ? 0 : Math.min(0.08, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      if (!document.hidden) {
        elapsed += dt;
        if (useFallback) {
          stepFallback();
        } else if (intro) {
          try {
            intro.draw(elapsed, 0);
            ctx.fillStyle = '#faf9f5';
            ctx.fillRect(0, 0, out.width, out.height);
            ctx.drawImage(paper, 0, 0, out.width, out.height);
            if (!inkDetected && (elapsed > 0.65 || (intro.stats?.().primitives || 0) > 0)) {
              inkDetected = true;
              setReadyToTap(true);
            }
          } catch {
            initFallback();
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    (async () => {
      try {
        const res = await fetch('/journey/opening.bundle.js');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const code = await res.text();
        const blobUrl = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
        let mod: { createIntro?: (canvas: HTMLCanvasElement) => Promise<BundleIntro> };
        try {
          mod = (await import(/* @vite-ignore */ blobUrl)) as {
            createIntro?: (canvas: HTMLCanvasElement) => Promise<BundleIntro>;
          };
        } finally {
          URL.revokeObjectURL(blobUrl);
        }
        if (cancelled) return;
        if (!mod.createIntro) {
          initFallback();
        } else {
          intro = await mod.createIntro(paper);
          if (cancelled) {
            intro.dispose?.();
            return;
          }
          syncSize();
          setTimeout(() => {
            if (!cancelled) setReadyToTap(true);
          }, 600);
        }
      } catch {
        if (!cancelled) initFallback();
      }
      if (!cancelled) {
        rafId = requestAnimationFrame(tick);
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncSize);
      try {
        intro?.dispose?.();
      } catch {
        // ignore dispose errors
      }
    };
  }, [visible]);

  if (!visible) return null;

  const triggerDissolve = (clientX?: number, clientY?: number) => {
    if (finishedRef.current || dissolving) return;
    setDissolving(true);
    if (typeof clientX === 'number' && typeof clientY === 'number' && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setRippleOrigin({
        x: Math.round(((clientX - rect.left) / Math.max(1, rect.width)) * 100),
        y: Math.round(((clientY - rect.top) / Math.max(1, rect.height)) * 100),
      });
    } else {
      setRippleOrigin({ x: 50, y: 50 });
    }
    window.setTimeout(() => {
      if (!finishedRef.current) {
        finishedRef.current = true;
        onFinish();
      }
    }, 680);
  };

  const skipImmediately = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish();
  };

  return (
    <div
      className={`mycelium-opening-overlay${dissolving ? ' is-dissolving' : ''}`}
      onClick={(e) => triggerDissolve(e.clientX, e.clientY)}
      role="button"
      tabIndex={0}
      aria-label="点击纸面进入共壤成员关系星图"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerDissolve();
        }
      }}
      style={
        rippleOrigin
          ? ({
              '--ripple-x': `${rippleOrigin.x}%`,
              '--ripple-y': `${rippleOrigin.y}%`,
            } as React.CSSProperties)
          : undefined
      }
    >
      <canvas ref={canvasRef} className="mycelium-opening-canvas" />
      <div className="mycelium-opening-frost" aria-hidden="true" />

      <div className="mycelium-opening-caption">
        <span className="mycelium-opening-kicker">SYMSOIL · 菌丝网络开场</span>
        <h3>每一次连接，都像菌丝在纸面生长</h3>
        <p>{readyToTap ? '轻触画面任意处荡开波纹，进入 320 位共创角色 3D 关系星图' : '菌丝正在生长…'}</p>
      </div>

      <button
        type="button"
        className="mycelium-skip-btn"
        onClick={skipImmediately}
      >
        跳过动画，直接看成员星图 →
      </button>
    </div>
  );
};
