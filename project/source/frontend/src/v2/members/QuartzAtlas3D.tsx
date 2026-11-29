import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ATLAS_EDGES,
  ATLAS_NODES,
  ATLAS_SCATTER_GROUPS,
} from './quartzAtlasData';
import {
  AtlasEdgeDetail,
  AtlasProfileDetail,
  fetchAtlasDetail,
} from '../ccti/cctiApi';

interface QuartzAtlas3DProps {
  active: boolean;
  onReplayIntro?: () => void;
}

interface SelectedInfo {
  type: 'profile' | 'edge';
  id: number;
  title: string;
  neighborCount?: number;
  neighborRoles?: string[];
  loading: boolean;
  error: string | null;
  profile?: AtlasProfileDetail;
  edge?: AtlasEdgeDetail;
}

const ORBIT_HOME = { yaw: 0.46, pitch: -0.24 };

function seededNoise(i: number): number {
  const n = Math.sin(i * 91.73 + 7.1) * 43758.5;
  return n - Math.floor(n) - 0.5;
}

export const QuartzAtlas3D: React.FC<QuartzAtlas3DProps> = ({ active, onReplayIntro }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState<SelectedInfo | null>(null);
  const [zoomPercent, setZoomPercent] = useState(100);

  const adj = useMemo(() => {
    const list = ATLAS_NODES.map(() => new Set<number>());
    for (const [a, b] of ATLAS_EDGES) {
      list[a].add(b);
      list[b].add(a);
    }
    return list;
  }, []);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return new Set<number>();
    const set = new Set<number>();
    ATLAS_NODES.forEach((n) => {
      if (n.role.toLowerCase().includes(q)) set.add(n.id);
    });
    return set;
  }, [searchQuery]);

  const searchMatchesRef = useRef<Set<number>>(searchMatches);
  searchMatchesRef.current = searchMatches;

  const detailCacheRef = useRef<Map<string, AtlasProfileDetail | AtlasEdgeDetail>>(new Map());
  const activeFetchRef = useRef<AbortController | null>(null);

  // Mutable 3D camera + simulation engine state stored in a ref for 60fps SVG manipulation
  const engineRef = useRef<{
    draw: () => void;
    resetView: () => void;
    zoomBy: (factor: number) => void;
    focusNode: (nodeId: number) => void;
    clearSelection: () => void;
    restartScatter: () => void;
  } | null>(null);

  const selectEntity = useCallback(
    async (nodeId: number, edgeId: number) => {
      activeFetchRef.current?.abort();
      if (nodeId < 0 && edgeId < 0) {
        setSelected(null);
        return;
      }

      const isProfile = nodeId >= 0;
      const type: 'profile' | 'edge' = isProfile ? 'profile' : 'edge';
      const id = isProfile ? nodeId : edgeId;
      const pair = !isProfile ? ATLAS_EDGES[edgeId] : null;
      const title = isProfile
        ? ATLAS_NODES[nodeId].role
        : pair
        ? pair.map((k) => ATLAS_NODES[k].role).join(' ↔ ')
        : '协作关系';
      const neighborRoles = isProfile
        ? [...adj[nodeId]].map((k) => ATLAS_NODES[k].role)
        : undefined;
      const cacheKey = `${type}/${id}`;
      const cached = detailCacheRef.current.get(cacheKey);

      if (cached) {
        setSelected({
          type,
          id,
          title,
          neighborCount: neighborRoles?.length,
          neighborRoles,
          loading: false,
          error: null,
          profile: isProfile ? (cached as AtlasProfileDetail) : undefined,
          edge: !isProfile ? (cached as AtlasEdgeDetail) : undefined,
        });
        return;
      }

      const controller = new AbortController();
      activeFetchRef.current = controller;
      setSelected({
        type,
        id,
        title,
        neighborCount: neighborRoles?.length,
        neighborRoles,
        loading: true,
        error: null,
      });

      try {
        const data = await fetchAtlasDetail(type, id, controller.signal);
        if (controller.signal.aborted) return;
        detailCacheRef.current.set(cacheKey, data);
        setSelected({
          type,
          id,
          title,
          neighborCount: neighborRoles?.length,
          neighborRoles,
          loading: false,
          error: null,
          profile: isProfile ? (data as AtlasProfileDetail) : undefined,
          edge: !isProfile ? (data as AtlasEdgeDetail) : undefined,
        });
      } catch {
        if (controller.signal.aborted) return;
        setSelected({
          type,
          id,
          title,
          neighborCount: neighborRoles?.length,
          neighborRoles,
          loading: false,
          error: '档案详情暂时无法载入，请稍后重试。',
        });
      }
    },
    [adj],
  );

  const selectEntityRef = useRef(selectEntity);
  selectEntityRef.current = selectEntity;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;

    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const NS = 'http://www.w3.org/2000/svg';
    const makeSvg = <K extends keyof SVGElementTagNameMap>(tag: K): SVGElementTagNameMap[K] => {
      const node = document.createElementNS(NS, tag);
      svg.appendChild(node);
      return node;
    };

    const lines = ATLAS_EDGES.map(() => makeSvg('line'));
    const dotLayer = makeSvg('g');
    const dots = ATLAS_NODES.map((_, i) => {
      const c = document.createElementNS(NS, 'circle');
      c.dataset.id = String(i);
      dotLayer.appendChild(c);
      return c;
    });

    const nameLayer = makeSvg('g');
    nameLayer.setAttribute('pointer-events', 'none');
    nameLayer.setAttribute('aria-hidden', 'true');
    const names = ATLAS_NODES.map((n, i) => {
      const t = document.createElementNS(NS, 'text');
      t.dataset.node = String(i);
      t.textContent = n.role;
      t.style.display = 'none';
      nameLayer.appendChild(t);
      return t;
    });

    const measureCanvas = document.createElement('canvas');
    const measure = measureCanvas.getContext('2d');
    const widths = new Map<number, number[]>();

    const scatter = ATLAS_NODES.map(({ id, xyz: [x, y] }) => [
      seededNoise(id * 2 + 401) * 1.65 - x + seededNoise(ATLAS_SCATTER_GROUPS[id] + 90) * 0.28,
      seededNoise(id * 2 + 402) * 1.65 - y + seededNoise(ATLAS_SCATTER_GROUPS[id] + 91) * 0.28,
    ]);

    const hubs = ATLAS_NODES.filter(({ id }) => adj[id].size >= 4).map((n) => n.id);
    const voices = hubs.map((h, i) => {
      const dist = ATLAS_NODES.map(() => Infinity);
      const queue = [h];
      dist[h] = 0;
      for (const u of queue) {
        for (const v of adj[u]) {
          if (dist[v] === Infinity) {
            dist[v] = dist[u] + 1;
            queue.push(v);
          }
        }
      }
      return { dist, phase: i * 2.39996, k: 0.32 + 0.021 * (i % 8), x: 0, y: 0 };
    });

    const mixes = ATLAS_NODES.map(({ id }) =>
      voices
        .slice()
        .sort((a, b) => a.dist[id] - b.dist[id])
        .slice(0, 2)
        .map((v) => [v, 1 / (1 + v.dist[id]) ** 3] as const),
    );

    const idle = ATLAS_NODES.map(() => [0, 0]);
    const delta = ATLAS_NODES.map(() => [0, 0]);
    const offset = ATLAS_NODES.map(() => [0, 0]);

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let yaw = ORBIT_HOME.yaw;
    let pitch = ORBIT_HOME.pitch;
    let z = 1;
    let px = 0;
    let py = 0;
    let sel = -1;
    let edge = -1;
    let hover = -1;
    let P: Array<[number, number, number, number]> = [];
    let basePoints: Array<[number, number, number, number]> = [];
    let start: number | null = performance.now();
    let lastAssembly = true;
    let idleTime = 0;
    let prevIdle: number | null = null;
    let zoomHold = 0;

    const fingers = new Map<number, [number, number]>();
    let blocked = false;
    let origin: [number, number] = [0, 0];

    const getLocalXY = (clientX: number, clientY: number): [number, number] => {
      const rect = svg.getBoundingClientRect();
      return [clientX - rect.left, clientY - rect.top];
    };

    const drawNames = (w: number, h: number, focus: number) => {
      const matches = searchMatchesRef.current;
      const budget = Math.floor(Math.max(0, z - 1.12) * Math.min(20, w / 47));
      const size = z >= 2.5 ? 15 : 13;
      if (!budget && focus < 0 && matches.size === 0) {
        nameLayer.style.display = 'none';
        return;
      }
      nameLayer.style.display = '';
      if (measure) {
        measure.font = `${size}px 'PingFang SC', sans-serif`;
        if (!widths.has(size)) {
          widths.set(
            size,
            ATLAS_NODES.map((n) => Math.ceil(measure.measureText(n.role).width)),
          );
        }
      }
      const wList = widths.get(size) || ATLAS_NODES.map((n) => n.role.length * size);
      const seen: number[] = [];
      const visible = P.map(([x, y], i) => ({ i, x, y, r: Number(dots[i].getAttribute('r')) || 3 }))
        .filter((o) => o.x >= 0 && o.x < w && o.y >= 0 && o.y < h);
      const blocks: Array<[number, number, number, number]> = visible.map((o) => [
        o.x - o.r - 1,
        o.y - o.r - 1,
        o.x + o.r + 1,
        o.y + o.r + 1,
      ]);

      const svgRect = svg.getBoundingClientRect();
      if (cardRef.current && cardRef.current.getClientRects().length) {
        const b = cardRef.current.getBoundingClientRect();
        blocks.push([
          b.left - svgRect.left,
          b.top - svgRect.top,
          b.right - svgRect.left,
          b.bottom - svgRect.top,
        ]);
      }

      visible.sort(
        (a, b) =>
          Number(b.i === focus) - Number(a.i === focus) ||
          Number(matches.has(b.i)) - Number(matches.has(a.i)) ||
          adj[b.i].size - adj[a.i].size ||
          a.i - b.i,
      );

      const maxLabels = budget + (focus >= 0 ? 1 : 0) + Math.min(8, matches.size);
      for (const { i, x, y, r } of visible) {
        if (seen.length >= maxLabels) break;
        const width = wList[i];
        const gap = r + 5;
        const candidates: Array<[number, number]> = [
          [x + gap, y - size / 2],
          [x - gap - width, y - size / 2],
          [x - width / 2, y - gap - size],
          [x - width / 2, y + gap],
        ];
        for (const [left, top] of candidates) {
          const box: [number, number, number, number] = [left - 2, top - 2, left + width + 2, top + size + 3];
          if (
            box[0] < 3 ||
            box[1] < 3 ||
            box[2] > w - 3 ||
            box[3] > h - 3 ||
            blocks.some(([l, t, rr, bb]) => l < box[2] && rr > box[0] && t < box[3] && bb > box[1])
          ) {
            continue;
          }
          const n = names[i];
          n.style.fontSize = `${size}px`;
          n.setAttribute('x', String(left));
          n.setAttribute('y', String(top + size * 0.85));
          seen.push(i);
          blocks.push(box);
          break;
        }
      }
      names.forEach((n, i) => {
        n.style.display = seen.includes(i) ? '' : 'none';
      });
    };

    const draw = () => {
      const w = svg.clientWidth;
      const h = svg.clientHeight;
      if (!w || !h) return;
      const s = Math.min(w * 0.44, h * 0.355) * z;
      const age = start === null ? 0 : (performance.now() - start) / 1000;
      const residual = motionQuery.matches || age >= 6 ? 0 : Math.exp(-1.35 * age) * (1 + 1.35 * age);

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      basePoints = ATLAS_NODES.map(({ id, xyz: [x0, y0, b0] }) => {
        const x = x0 + scatter[id][0] * residual;
        const y = y0 + scatter[id][1] * residual;
        const a = x * cosY + b0 * sinY;
        const c = b0 * cosY - x * sinY;
        const v = y * cosP - c * sinP;
        const depth = c * cosP + y * sinP;
        const k = 1 / (1 - depth * 0.14);
        return [w / 2 + px + s * (a * k + offset[id][0]), h * 0.5 + py + s * (v * k + offset[id][1]), depth, k];
      });

      P = basePoints.map(([x, y, d, k], i) => [x + idle[i][0], y + idle[i][1], d, k]);

      const focus = sel < 0 ? hover : sel;
      const matches = searchMatchesRef.current;
      const hasSearch = matches.size > 0;

      ATLAS_EDGES.forEach(([a, b], i) => {
        const l = lines[i];
        const on =
          i === edge ||
          a === focus ||
          b === focus ||
          (hasSearch && (matches.has(a) || matches.has(b)));
        l.setAttribute('x1', String(P[a][0]));
        l.setAttribute('y1', String(P[a][1]));
        l.setAttribute('x2', String(P[b][0]));
        l.setAttribute('y2', String(P[b][1]));
        l.setAttribute('stroke', on ? '#3a6f59' : '#aeb2ad');
        l.setAttribute('stroke-width', on ? '1.5' : '0.8');
        l.setAttribute('opacity', on ? '0.92' : focus >= 0 || edge >= 0 || hasSearch ? '0.16' : '0.52');
      });

      let tail: Element | null = null;
      const sortedIds = ATLAS_NODES.map((_, i) => i).sort((a, b) => P[a][2] - P[b][2]);
      for (const i of sortedIds) {
        const c = dots[i];
        const isMatch = matches.has(i);
        const near =
          focus === i ||
          adj[i].has(focus) ||
          (edge >= 0 && (ATLAS_EDGES[edge][0] === i || ATLAS_EDGES[edge][1] === i)) ||
          isMatch;
        const expected = tail ? tail.nextElementSibling : dotLayer.firstElementChild;
        if (expected !== c) {
          dotLayer.insertBefore(c, expected);
        }
        tail = c;
        const baseR = (1.55 + adj[i].size * 0.85) * P[i][3] * Math.sqrt(z);
        const r = isMatch ? Math.max(baseR * 1.45, 5.5) : baseR;
        const shade = [0, 1, 2].map((k) => Math.round(162 - P[i][2] * 17 + k)).join(',');
        c.setAttribute('cx', String(P[i][0]));
        c.setAttribute('cy', String(P[i][1]));
        c.setAttribute('r', String(r));
        c.setAttribute('fill', isMatch ? '#d4862a' : near ? '#2f654e' : `rgb(${shade})`);
        c.setAttribute('opacity', near || (focus < 0 && edge < 0 && !hasSearch) ? '1' : '0.26');
      }

      drawNames(w, h, focus);
    };

    const idleFrame = (t: number, dt: number) => {
      if (!basePoints.length) return;
      const gain = Math.min(1, t / 3);
      const ease = -Math.expm1(-dt * 3);
      let sx = 0;
      let sy = 0;
      let count = 0;
      for (const v of voices) {
        v.x = 9 * Math.sin(t * v.k + v.phase);
        v.y = 8 * Math.sin(t * (v.k + 0.08) - v.phase);
      }
      for (const { id } of ATLAS_NODES) {
        const d = delta[id];
        d[0] = 0;
        d[1] = 0;
        if (id === hover || (nameLayer.style.display !== 'none' && names[id].style.display !== 'none')) {
          continue;
        }
        let x = 0;
        let y = 0;
        let wSum = 0;
        for (const [v, k] of mixes[id]) {
          x += v.x * k;
          y += v.y * k;
          wSum += k;
        }
        d[0] = ((gain * x) / wSum - idle[id][0]) * ease;
        d[1] = ((gain * y) / wSum - idle[id][1]) * ease;
        sx += d[0];
        sy += d[1];
        count += 1;
      }
      if (!count) return;
      for (const { id } of ATLAS_NODES) {
        if (id === hover || (nameLayer.style.display !== 'none' && names[id].style.display !== 'none')) {
          continue;
        }
        const a = idle[id];
        const d = delta[id];
        const b = basePoints[id];
        const p = P[id];
        a[0] += d[0] - sx / count;
        a[1] += d[1] - sy / count;
        p[0] = b[0] + a[0];
        p[1] = b[1] + a[1];
        dots[id].setAttribute('cx', String(p[0]));
        dots[id].setAttribute('cy', String(p[1]));
      }
      ATLAS_EDGES.forEach(([a, b], i) => {
        const l = lines[i];
        l.setAttribute('x1', String(P[a][0]));
        l.setAttribute('y1', String(P[a][1]));
        l.setAttribute('x2', String(P[b][0]));
        l.setAttribute('y2', String(P[b][1]));
      });
    };

    const pick = (x: number, y: number, isTouch: boolean): [number, number] => {
      let best = Infinity;
      let id = -1;
      P.forEach(([a, b], i) => {
        const v = Math.hypot(a - x, b - y);
        const r = Number(dots[i].getAttribute('r')) || 3;
        if (v < Math.max(r + 3, isTouch ? 10 : 6) && v < best) {
          best = v;
          id = i;
        }
      });
      if (id >= 0) return [id, -1];
      best = isTouch ? 6 : 4;
      let ix = -1;
      lines.forEach((l, i) => {
        const a = Number(l.getAttribute('x1'));
        const b = Number(l.getAttribute('y1'));
        const c = Number(l.getAttribute('x2'));
        const d = Number(l.getAttribute('y2'));
        const dx = c - a;
        const dy = d - b;
        const f = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
        const v = Math.hypot(x - a - f * dx, y - b - f * dy);
        if (v < best) {
          best = v;
          ix = i;
        }
      });
      return [-1, ix];
    };

    const zoom = (
      factor: number,
      x = svg.clientWidth / 2,
      y = svg.clientHeight / 2,
      u = x,
      v = y,
    ) => {
      zoomHold = performance.now() + 350;
      const nz = Math.max(0.65, Math.min(6, z * factor));
      const r = nz / z;
      px = u - svg.clientWidth / 2 - (x - svg.clientWidth / 2 - px) * r;
      py = v - svg.clientHeight / 2 - (y - svg.clientHeight / 2 - py) * r;
      z = nz;
      setZoomPercent(Math.round(z * 100));
      draw();
    };

    const show = (nodeId: number, edgeId: number) => {
      sel = nodeId;
      edge = edgeId;
      hover = -1;
      draw();
      void selectEntityRef.current(nodeId, edgeId);
    };

    const span = (pts: Array<[number, number]>) =>
      Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]);

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const [lx, ly] = getLocalXY(e.clientX, e.clientY);
      zoom(Math.exp(-0.002 * e.deltaY), lx, ly);
    };

    const onPointerDown = (e: PointerEvent) => {
      const p = getLocalXY(e.clientX, e.clientY);
      if (!fingers.size) {
        origin = p;
        blocked = false;
      } else {
        blocked = true;
      }
      fingers.set(e.pointerId, p);
      try {
        svg.setPointerCapture(e.pointerId);
      } catch {
        // ignore capture error
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const id = e.pointerId;
      const [x, y] = getLocalXY(e.clientX, e.clientY);
      const old = fingers.get(id);
      if (!old) {
        if (e.pointerType === 'mouse') {
          const h = pick(x, y, false)[0];
          if (h !== hover) {
            hover = h;
            draw();
          }
        }
        return;
      }
      const before = [...fingers.values()];
      fingers.set(id, [x, y]);
      if (fingers.size === 2) {
        const after = [...fingers.values()];
        const mid = (arr: Array<[number, number]>, k: 0 | 1) => (arr[0][k] + arr[1][k]) / 2;
        zoom(
          span(after) / Math.max(1, span(before)),
          mid(before, 0),
          mid(before, 1),
          mid(after, 0),
          mid(after, 1),
        );
      } else if (fingers.size === 1) {
        if (Math.hypot(x - origin[0], y - origin[1]) > 4) blocked = true;
        if (!blocked) return;
        const dx = x - old[0];
        const dy = y - old[1];
        yaw += dx * 0.009;
        pitch += dy * 0.009;
        draw();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!fingers.delete(e.pointerId)) return;
      if (!blocked) {
        const [lx, ly] = getLocalXY(e.clientX, e.clientY);
        const [ni, ei] = pick(lx, ly, e.pointerType === 'touch');
        show(ni, ei);
      }
      if (fingers.size) blocked = true;
    };

    const onPointerCancel = (e: PointerEvent) => {
      blocked = true;
      fingers.delete(e.pointerId);
    };

    const onPointerLeave = () => {
      if (hover >= 0) {
        hover = -1;
        draw();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') show(-1, -1);
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    svg.addEventListener('wheel', onWheel, { passive: false });
    svg.addEventListener('pointerdown', onPointerDown);
    svg.addEventListener('pointermove', onPointerMove);
    svg.addEventListener('pointerup', onPointerUp);
    svg.addEventListener('pointercancel', onPointerCancel);
    svg.addEventListener('lostpointercapture', onPointerCancel);
    svg.addEventListener('pointerleave', onPointerLeave);
    svg.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);

    const ro = new ResizeObserver(() => draw());
    ro.observe(svg);

    let rafId = 0;
    const anim = (now: number) => {
      if (!document.hidden) {
        if (lastAssembly) {
          prevIdle = null;
          draw();
          lastAssembly = !motionQuery.matches && start !== null && performance.now() - start < 6000;
        } else if (
          !motionQuery.matches &&
          z < 1.6 &&
          now >= zoomHold &&
          sel < 0 &&
          edge < 0 &&
          !fingers.size &&
          searchMatchesRef.current.size === 0
        ) {
          const dt = prevIdle === null ? 0 : Math.min(0.2, (now - prevIdle) / 1000);
          idleTime += dt;
          prevIdle = now;
          idleFrame(idleTime, dt);
        } else {
          prevIdle = null;
        }
      }
      rafId = requestAnimationFrame(anim);
    };

    draw();
    rafId = requestAnimationFrame(anim);

    engineRef.current = {
      draw,
      resetView: () => {
        yaw = ORBIT_HOME.yaw;
        pitch = ORBIT_HOME.pitch;
        z = 1;
        px = 0;
        py = 0;
        setZoomPercent(100);
        show(-1, -1);
      },
      zoomBy: (factor: number) => zoom(factor),
      focusNode: (nodeId: number) => {
        if (nodeId >= 0 && nodeId < ATLAS_NODES.length) {
          if (z < 1.6) {
            z = 1.6;
            setZoomPercent(160);
          }
          show(nodeId, -1);
        }
      },
      clearSelection: () => show(-1, -1),
      restartScatter: () => {
        start = performance.now();
        lastAssembly = true;
        draw();
      },
    };

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      svg.removeEventListener('wheel', onWheel);
      svg.removeEventListener('pointerdown', onPointerDown);
      svg.removeEventListener('pointermove', onPointerMove);
      svg.removeEventListener('pointerup', onPointerUp);
      svg.removeEventListener('pointercancel', onPointerCancel);
      svg.removeEventListener('lostpointercapture', onPointerCancel);
      svg.removeEventListener('pointerleave', onPointerLeave);
      svg.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
      activeFetchRef.current?.abort();
      engineRef.current = null;
    };
  }, [adj]);

  // Re-trigger gentle assembly whenever intro finishes and reveals atlas
  useEffect(() => {
    if (active) {
      engineRef.current?.restartScatter();
    }
  }, [active]);

  // Re-draw when search query changes
  useEffect(() => {
    engineRef.current?.draw();
  }, [searchMatches]);

  const firstMatchId = useMemo(() => {
    if (!searchMatches.size) return -1;
    return [...searchMatches][0];
  }, [searchMatches]);

  return (
    <div ref={stageRef} className="quartz-atlas-stage">
      {/* Top-left floating toolbar */}
      <div className="quartz-atlas-toolbar">
        <div className="quartz-atlas-search">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索 320 位角色（如：园艺、策展、代码、木工…）"
            aria-label="搜索关系星图角色"
          />
          {searchQuery.trim() ? (
            <span className="quartz-atlas-search-count">
              {searchMatches.size} 位
              {firstMatchId >= 0 ? (
                <button
                  type="button"
                  className="quartz-atlas-jump-btn"
                  onClick={() => engineRef.current?.focusNode(firstMatchId)}
                >
                  查看档案
                </button>
              ) : null}
            </span>
          ) : null}
        </div>

        <div className="quartz-atlas-controls">
          <button
            type="button"
            onClick={() => engineRef.current?.zoomBy(1.25)}
            title="放大星图"
          >
            +
          </button>
          <span className="quartz-atlas-zoom-readout">{zoomPercent}%</span>
          <button
            type="button"
            onClick={() => engineRef.current?.zoomBy(0.8)}
            title="缩小星图"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => engineRef.current?.resetView()}
            title="重置 3D 视角"
          >
            重置视角
          </button>
          {onReplayIntro ? (
            <button
              type="button"
              onClick={onReplayIntro}
              title="重看菌丝生长开场动画"
            >
              重看开场
            </button>
          ) : null}
        </div>
      </div>

      {/* Main 3D SVG Canvas */}
      <svg
        ref={svgRef}
        className="quartz-atlas-svg"
        aria-label="共壤示例成员关系 3D 星图（320 位角色）"
      />

      {/* Bottom-left subtle legend */}
      <div className="quartz-atlas-legend">
        <span>320 位示例角色 · 378 条协作脉络</span>
        <span>拖拽旋转 3D 星图 · 滚轮/双指缩放 · 点击节点或连线查看档案</span>
      </div>

      {/* Right-hand detail drawer */}
      {selected ? (
        <aside ref={cardRef} className="quartz-atlas-card" aria-live="polite">
          <div className="quartz-atlas-card-head">
            <small>
              {selected.type === 'profile'
                ? `人物档案 · ${selected.profile?.label || '示例角色'}`
                : '协作连线档案'}
            </small>
            <button
              type="button"
              className="quartz-atlas-close-btn"
              onClick={() => engineRef.current?.clearSelection()}
            >
              关闭
            </button>
          </div>

          <h3>{selected.title}</h3>

          {selected.loading ? (
            <p className="quartz-atlas-muted" role="status">
              正在载入角色档案…
            </p>
          ) : selected.error ? (
            <div className="quartz-atlas-error">
              <p>{selected.error}</p>
              <button
                type="button"
                onClick={() =>
                  void selectEntity(
                    selected.type === 'profile' ? selected.id : -1,
                    selected.type === 'edge' ? selected.id : -1,
                  )
                }
              >
                重试
              </button>
            </div>
          ) : selected.type === 'profile' && selected.profile ? (
            <div className="quartz-atlas-card-body">
              <p className="quartz-atlas-bio">{selected.profile.bio}</p>

              <details open className="quartz-atlas-details">
                <summary>
                  完整资料 · {selected.neighborCount || 0} 位关联角色
                </summary>
                <p className="quartz-atlas-longbio">{selected.profile.longBio}</p>

                {selected.profile.experiences?.length ? (
                  <div className="quartz-atlas-section">
                    <strong>共创经历</strong>
                    {selected.profile.experiences.map((item, idx) => (
                      <p key={`exp-${idx}`}>
                        <em>{item.title}</em> {item.text}
                      </p>
                    ))}
                  </div>
                ) : null}

                {selected.profile.resources?.length ? (
                  <div className="quartz-atlas-section">
                    <strong>可分享资源</strong>
                    {selected.profile.resources.map((item, idx) => (
                      <p key={`res-${idx}`}>
                        <em>{item.title}</em> {item.text}
                      </p>
                    ))}
                  </div>
                ) : null}

                {selected.neighborRoles?.length ? (
                  <div className="quartz-atlas-section">
                    <strong>关联伙伴</strong>
                    <div className="quartz-atlas-chips">
                      {selected.neighborRoles.map((roleName, idx) => (
                        <span key={`${roleName}-${idx}`}>{roleName}</span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </details>

              <small className="quartz-atlas-notice">{selected.profile.notice}</small>
            </div>
          ) : selected.type === 'edge' && selected.edge ? (
            <div className="quartz-atlas-card-body">
              <div className="quartz-atlas-chips">
                {selected.edge.labels.map((lbl, idx) => (
                  <span key={`${lbl}-${idx}`}>{lbl}</span>
                ))}
              </div>
              {selected.edge.note ? <p className="quartz-atlas-bio">{selected.edge.note}</p> : null}
              <small className="quartz-atlas-notice">示例协作关系，用于展示共壤社区的多元协同网络。</small>
            </div>
          ) : null}
        </aside>
      ) : null}
    </div>
  );
};
