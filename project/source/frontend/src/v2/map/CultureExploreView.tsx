import React, { useMemo, useState } from 'react';
import {
  CULTURE_DATA,
  CulturePeak,
  CultureVillage,
  filterCultureVillages,
  filterPeaks,
  getArchive,
  getCultureVillage,
  getCultureVillageStories,
  getPeak,
  getSource,
  getStoryPhotos,
  getVillageEntryStory,
} from './jiuhuaModel';
import {
  VillageResourceRecord,
  findResourceVillageByCultureVillageId,
} from './villageResourcesData';
import { LightboxPayload } from './PhotoLightbox';

export interface CultureExploreNavState {
  mapLayer: 'all' | 'peaks' | 'villages';
  theme: string;
  query: string;
  selectedPeakId: string | null;
  selectedVillageId: string | null;
  villageStoryId: string | null;
  peakRouteId: string | null;
  villageRouteId: string | null;
}

interface CultureExploreViewProps {
  navState: CultureExploreNavState;
  onChangeNavState: (updater: (prev: CultureExploreNavState) => CultureExploreNavState) => void;
  collectedIds: Set<string>;
  onOpenArchive: (archiveId: string, saveReturnContext?: boolean) => void;
  onOpenLightbox: (payload: LightboxPayload) => void;
  onOpenSource: (sourceId: string) => void;
  onCollectStories: (ids: string[]) => void;
  onGoZine: () => void;
  onGoRoutes: () => void;
  onOpenResourceVillage: (village: VillageResourceRecord) => void;
}

function getMapPosition(
  item: CulturePeak | CultureVillage,
  type: 'peak' | 'village',
  mapLayer: 'all' | 'peaks' | 'villages',
): { x: number; y: number } {
  const all = mapLayer === 'all';
  if (type === 'peak') {
    const p = item as CulturePeak;
    if (!all) return { x: p.x, y: p.y };
    const i = CULTURE_DATA.peaks.indexOf(p);
    return { x: [18, 50, 82][i % 3], y: 14 + Math.floor(i / 3) * 12 };
  }
  const v = item as CultureVillage;
  const list = CULTURE_DATA.villages;
  const i = list.indexOf(v);
  const cols = 4;
  const rows = Math.ceil(list.length / cols);
  const start = all ? 57 : 18;
  const end = all ? 88 : 82;
  return {
    x: [14, 38, 62, 86][i % cols],
    y: start + (Math.floor(i / cols) * (end - start)) / Math.max(1, rows - 1),
  };
}

const CONTOUR_CENTERS: [number, number, number][] = [
  [270, 240, 142],
  [515, 220, 138],
  [795, 210, 120],
  [258, 452, 166],
  [491, 430, 143],
  [710, 373, 126],
  [263, 647, 110],
  [588, 635, 146],
  [806, 569, 113],
];

const MapContourArt: React.FC = React.memo(() => {
  const contours = useMemo(() => {
    const items: { d: string; fill: string; strokeOpacity: number; key: string }[] = [];
    CONTOUR_CENTERS.forEach(([cx, cy, rad], k) => {
      for (let level = 1; level <= 8; level += 1) {
        let path = '';
        const r = (rad * level) / 8;
        for (let a = 0; a <= 80; a += 1) {
          const t = (a / 80) * 2 * Math.PI;
          const wobble = 1 + 0.1 * Math.sin(t * 3 + k) + 0.05 * Math.cos(t * 5 + k * 2);
          const x = cx + Math.cos(t) * r * wobble;
          const y = cy + Math.sin(t) * r * wobble * 0.74;
          path += `${a ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `;
        }
        items.push({
          key: `${k}-${level}`,
          d: `${path}Z`,
          fill: level === 8 ? '#c4d0ae' : 'none',
          strokeOpacity: 0.27 + level * 0.025,
        });
      }
    });
    return items;
  }, []);

  const trees = useMemo(
    () =>
      Array.from({ length: 32 }, (_, i) => ({
        key: i,
        x: 110 + ((i * 137) % 785),
        y: 110 + ((i * 83) % 600),
      })),
    [],
  );

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1000 800"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="jmap-schematic-art"
    >
      <defs>
        <pattern id="jmap-grain" width="37" height="43" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="8" r=".8" fill="#768c63" opacity=".07" />
          <circle cx="25" cy="31" r=".65" fill="#768c63" opacity=".08" />
        </pattern>
        <radialGradient id="jmap-valley">
          <stop stopColor="#d5dfc3" stopOpacity=".6" />
          <stop offset="1" stopColor="#e9eddf" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1000" height="800" fill="#e9eddf" />
      <ellipse cx="550" cy="380" rx="480" ry="380" fill="url(#jmap-valley)" />
      {contours.map((c) => (
        <path
          key={c.key}
          d={c.d}
          fill={c.fill}
          fillOpacity=".12"
          stroke="#a8b994"
          strokeOpacity={c.strokeOpacity}
          strokeWidth=".8"
        />
      ))}
      <path
        d="M1020 281C850 390 640 245 595 352S606 510 468 552 383 707 204 823"
        fill="none"
        stroke="#b4c8b5"
        strokeWidth="8"
        opacity=".55"
      />
      <path
        d="M1020 281C850 390 640 245 595 352S606 510 468 552 383 707 204 823"
        fill="none"
        stroke="#eaf0e3"
        strokeWidth="3"
        opacity=".65"
      />
      {trees.map((t) => (
        <g key={t.key} transform={`translate(${t.x} ${t.y})`} stroke="#a9b991" fill="none" opacity=".54">
          <path d="M0 16V0M-7 9 0 0 7 9M-9 16 0 6 9 16" strokeWidth="1.1" />
        </g>
      ))}
      <rect width="1000" height="800" fill="url(#jmap-grain)" />
    </svg>
  );
});

const CultureExploreView: React.FC<CultureExploreViewProps> = ({
  navState,
  onChangeNavState,
  collectedIds,
  onOpenArchive,
  onOpenLightbox,
  onOpenSource,
  onCollectStories,
  onGoZine,
  onGoRoutes,
  onOpenResourceVillage,
}) => {
  const [featuredExpanded, setFeaturedExpanded] = useState(false);
  const [villagesExpanded, setVillagesExpanded] = useState(false);
  const [storyTab, setStoryTab] = useState<'story' | 'nature' | 'clues'>('story');
  const [zoom, setZoom] = useState(1);
  const [infoOpen, setInfoOpen] = useState(false);
  const [peakQuizAnswers, setPeakQuizAnswers] = useState<Record<string, number>>({});
  const [archiveQuizAnswers, setArchiveQuizAnswers] = useState<Record<string, number>>({});

  const activePeakRoute = useMemo(
    () => CULTURE_DATA.routes.find((r) => r.id === navState.peakRouteId) || null,
    [navState.peakRouteId],
  );
  const activeVillageRoute = useMemo(
    () => CULTURE_DATA.villageRoutes.find((r) => r.id === navState.villageRouteId) || null,
    [navState.villageRouteId],
  );

  const visiblePeaks = useMemo(() => {
    if (navState.mapLayer === 'villages') return [];
    if (activePeakRoute) {
      return activePeakRoute.peaks
        .map((id) => getPeak(id))
        .filter((p): p is CulturePeak => Boolean(p));
    }
    return filterPeaks(navState.theme, navState.query);
  }, [navState.mapLayer, navState.theme, navState.query, activePeakRoute]);

  const visibleVillages = useMemo(() => {
    if (navState.mapLayer === 'peaks' || activePeakRoute) return [];
    if (activeVillageRoute) {
      return activeVillageRoute.villages
        .map((id) => getCultureVillage(id))
        .filter((v): v is CultureVillage => Boolean(v));
    }
    return filterCultureVillages(navState.theme, navState.query);
  }, [navState.mapLayer, navState.theme, navState.query, activePeakRoute, activeVillageRoute]);

  const activeVillage = useMemo(() => {
    if (!navState.selectedVillageId) return null;
    return visibleVillages.find((v) => v.id === navState.selectedVillageId) || null;
  }, [navState.selectedVillageId, visibleVillages]);

  const activePeak = useMemo(() => {
    if (activeVillage) return null;
    if (navState.selectedPeakId) {
      const found = visiblePeaks.find((p) => p.id === navState.selectedPeakId);
      if (found) return found;
    }
    return visiblePeaks[0] || null;
  }, [activeVillage, navState.selectedPeakId, visiblePeaks]);

  const fallbackVillage = useMemo(() => {
    if (activeVillage || activePeak) return null;
    return visibleVillages[0] || null;
  }, [activeVillage, activePeak, visibleVillages]);

  const displayedVillage = activeVillage || fallbackVillage;

  const zoomLimit = navState.mapLayer === 'all' ? 1.2 : 1.4;
  const effectiveZoom = Math.min(zoom, zoomLimit);

  const routePathD = useMemo(() => {
    if (activePeakRoute) {
      const pts = activePeakRoute.peaks
        .map((id) => getPeak(id))
        .filter((p): p is CulturePeak => Boolean(p));
      return pts
        .map((p, i) => {
          const pos = getMapPosition(p, 'peak', navState.mapLayer);
          return `${i ? 'L' : 'M'}${pos.x * 10} ${pos.y * 8}`;
        })
        .join(' ');
    }
    if (activeVillageRoute) {
      const pts = activeVillageRoute.villages
        .map((id) => getCultureVillage(id))
        .filter((v): v is CultureVillage => Boolean(v));
      return pts
        .map((v, i) => {
          const pos = getMapPosition(v, 'village', navState.mapLayer);
          return `${i ? 'L' : 'M'}${pos.x * 10} ${pos.y * 8}`;
        })
        .join(' ');
    }
    return '';
  }, [activePeakRoute, activeVillageRoute, navState.mapLayer]);

  const selectPeak = (peakId: string, clearFilters = false) => {
    setStoryTab('story');
    onChangeNavState((prev) => ({
      ...prev,
      mapLayer: prev.mapLayer === 'villages' ? 'peaks' : prev.mapLayer,
      theme: clearFilters ? 'all' : prev.theme,
      query: clearFilters ? '' : prev.query,
      peakRouteId: clearFilters ? null : prev.peakRouteId,
      villageRouteId: null,
      selectedVillageId: null,
      villageStoryId: null,
      selectedPeakId: peakId,
    }));
  };

  const selectVillage = (villageId: string, clearFilters = false) => {
    const v = getCultureVillage(villageId);
    if (!v) return;
    setStoryTab('story');
    onChangeNavState((prev) => ({
      ...prev,
      mapLayer: prev.mapLayer === 'peaks' ? 'villages' : prev.mapLayer,
      theme: clearFilters ? 'all' : prev.theme,
      query: clearFilters ? '' : prev.query,
      peakRouteId: null,
      villageRouteId: clearFilters ? null : prev.villageRouteId,
      selectedPeakId: null,
      selectedVillageId: villageId,
      villageStoryId: getVillageEntryStory(v, clearFilters ? null : prev.villageRouteId),
    }));
  };

  const resetFilters = () => {
    setZoom(1);
    onChangeNavState((prev) => ({
      ...prev,
      mapLayer: 'all',
      theme: 'all',
      query: '',
      peakRouteId: null,
      villageRouteId: null,
    }));
  };

  const pickSurpriseStory = () => {
    const pool = CULTURE_DATA.visitor.featured;
    const picked = pool[Math.floor(Math.random() * pool.length)] || 'A01';
    onOpenArchive(picked, true);
  };

  const hasFilters =
    navState.mapLayer !== 'all' ||
    navState.theme !== 'all' ||
    navState.query.trim().length > 0 ||
    Boolean(activePeakRoute) ||
    Boolean(activeVillageRoute);

  const renderSourceChips = (refs: string[]) => (
    <div className="jmap-source-chips">
      {refs.map((id) => {
        const s = getSource(id);
        if (!s) return null;
        return s.url ? (
          <a key={id} href={s.url} target="_blank" rel="noopener noreferrer" className="jmap-source-chip">
            {s.title} ↗
          </a>
        ) : (
          <button
            key={id}
            type="button"
            className="jmap-source-chip"
            onClick={() => onOpenSource(id)}
          >
            {s.title}
          </button>
        );
      })}
    </div>
  );

  const visibleFeatured = featuredExpanded
    ? CULTURE_DATA.visitor.featured
    : CULTURE_DATA.visitor.featured.slice(0, 3);
  const visibleVillageQuick = villagesExpanded
    ? CULTURE_DATA.villages
    : CULTURE_DATA.villages.slice(0, 6);

  const villageStoryIds = useMemo(() => {
    if (!displayedVillage) return [];
    const matched = getCultureVillageStories(displayedVillage, navState.theme, navState.query).map(
      (s) => s.id,
    );
    return matched.length ? matched : displayedVillage.archives;
  }, [displayedVillage, navState.theme, navState.query]);

  const activeVillageStory = useMemo(() => {
    if (!displayedVillage) return null;
    const id =
      navState.villageStoryId && villageStoryIds.includes(navState.villageStoryId)
        ? navState.villageStoryId
        : villageStoryIds[0];
    return getArchive(id) || null;
  }, [displayedVillage, navState.villageStoryId, villageStoryIds]);

  const linkedResourceVillage = displayedVillage
    ? findResourceVillageByCultureVillageId(displayedVillage.id)
    : undefined;

  return (
    <div className="jmap-culture-view" data-testid="jmap-view-culture">
      <section className="jmap-culture-hero">
        <div>
          <p className="jmap-eyebrow">浙江 · 衢州 · 柯城 · 九华乡（灵鹫山）</p>
          <h2>山里村里，故事都好听。</h2>
          <p>
            九座山峰、十六处村落、五十篇山乡档案。点一座山，或逛一个村，听春神、古道、茶筒与诗句里的九华。
          </p>
        </div>
        <div className="jmap-culture-hero__actions">
          <button
            type="button"
            className="jmap-btn jmap-btn--primary"
            data-testid="jmap-surprise-btn"
            onClick={pickSurpriseStory}
          >
            替我挑个故事 ↗
          </button>
          <button
            type="button"
            className="jmap-btn"
            onClick={() => selectVillage('V01', true)}
          >
            先逛逛妙源村 ↓
          </button>
        </div>
      </section>

      <section className="jmap-card jmap-featured-strip">
        <div className="jmap-section-head">
          <div>
            <p className="jmap-eyebrow">先听哪个？</p>
            <h3>山乡有许多有趣的事</h3>
          </div>
          <button
            type="button"
            className="jmap-link-btn"
            onClick={() => setFeaturedExpanded((v) => !v)}
          >
            {featuredExpanded ? '收起推荐 ↑' : '再看三个故事 ↓'}
          </button>
        </div>
        <div className="jmap-featured-grid">
          {visibleFeatured.map((id) => {
            const story = getArchive(id);
            if (!story) return null;
            const thumb = getStoryPhotos(story)[0];
            return (
              <button
                key={id}
                type="button"
                className="jmap-featured-card"
                onClick={() => onOpenArchive(id, true)}
              >
                {thumb && <img src={thumb.src} alt={thumb.caption} loading="lazy" />}
                <div>
                  <strong>{story.visitor.hook}</strong>
                  <p>{story.visitor.intro}</p>
                  <span>听这个故事 ↗</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="jmap-card jmap-village-quick-strip">
        <div className="jmap-section-head">
          <div>
            <p className="jmap-eyebrow">村庄也是故事的主角</p>
            <h3>16 处村庄与自然村快速入口</h3>
          </div>
          <button
            type="button"
            className="jmap-link-btn"
            onClick={() => setVillagesExpanded((v) => !v)}
          >
            {villagesExpanded ? '收起列表 ↑' : `展开全部 ${CULTURE_DATA.villages.length} 处村庄 ↓`}
          </button>
        </div>
        <div className="jmap-quick-village-pills">
          {visibleVillageQuick.map((v) => {
            const hasRes = Boolean(findResourceVillageByCultureVillageId(v.id));
            return (
              <button
                key={v.id}
                type="button"
                className={`jmap-quick-village-btn${displayedVillage?.id === v.id ? ' is-active' : ''}`}
                onClick={() => selectVillage(v.id, true)}
              >
                <strong>⌂ {v.name}</strong>
                <small>
                  {v.archives.length} 个故事{hasRes ? ' · 含实用资源' : ''}
                </small>
              </button>
            );
          })}
        </div>
        <details className="jmap-place-tip">
          <summary>听说“谷口”有很多故事，先认认名字 ↓</summary>
          <p>
            旧文章里的谷口，有时指一片村落。外宅、云头、新宅、源口各有故事；这里分别打开，不把同一个旧名字当成今天的完整村界。
          </p>
          <button
            type="button"
            className="jmap-link-btn"
            onClick={() => onOpenArchive('A26', true)}
          >
            听听地名的故事 ↗
          </button>
        </details>
      </section>

      <section className="jmap-explorer-grid" aria-label="九华山峰与村庄文化探索器">
        <aside className="jmap-explorer-sidebar">
          <div className="jmap-explorer-sidebar__head">
            <span>你想听什么</span>
            <span className="jmap-mono">INDEX</span>
          </div>
          <input
            type="search"
            value={navState.query}
            onChange={(e) =>
              onChangeNavState((prev) => ({
                ...prev,
                query: e.target.value,
                peakRouteId: null,
                villageRouteId: null,
              }))
            }
            placeholder="村名、山名或故事"
            aria-label="搜索山峰、村庄或故事"
            className="jmap-sidebar-search"
            data-testid="jmap-culture-search"
          />

          <p className="jmap-filter-label">想看哪里</p>
          <div className="jmap-segmented">
            {([
              ['all', '山与村'],
              ['peaks', '看山'],
              ['villages', '逛村'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                data-testid={`jmap-layer-${key}`}
                aria-pressed={navState.mapLayer === key}
                className={navState.mapLayer === key ? 'is-active' : ''}
                onClick={() => {
                  setZoom(1);
                  onChangeNavState((prev) => ({
                    ...prev,
                    mapLayer: key,
                    peakRouteId: null,
                    villageRouteId: null,
                  }));
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <p className="jmap-filter-label">探索主题</p>
          <div className="jmap-theme-list">
            {CULTURE_DATA.themes.map((t) => (
              <button
                key={t.id}
                type="button"
                data-testid={`jmap-theme-${t.id}`}
                aria-pressed={navState.theme === t.id}
                className={navState.theme === t.id ? 'is-active' : ''}
                onClick={() => {
                  setZoom(1);
                  onChangeNavState((prev) => ({
                    ...prev,
                    theme: t.id,
                    peakRouteId: null,
                    villageRouteId: null,
                  }));
                }}
              >
                {t.name}
              </button>
            ))}
          </div>

          <div className="jmap-index-summary">
            <span>
              {visiblePeaks.length} 座山 · {visibleVillages.length} 处村
            </span>
            {hasFilters && (
              <button type="button" className="jmap-link-btn" onClick={resetFilters}>
                清除 ↺
              </button>
            )}
          </div>

          <div className="jmap-place-index">
            {navState.mapLayer !== 'villages' && (
              <div>
                <div className="jmap-list-heading">
                  <span>山峰</span>
                  <span>{visiblePeaks.length}</span>
                </div>
                {visiblePeaks.length > 0 ? (
                  <div className="jmap-index-rows">
                    {visiblePeaks.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        data-testid={`jmap-peak-row-${p.id}`}
                        className={`jmap-index-row${activePeak?.id === p.id ? ' is-selected' : ''}`}
                        onClick={() => selectPeak(p.id)}
                      >
                        <span className="jmap-mono">{p.id}</span>
                        <span>{p.name}</span>
                        <small>山峰</small>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="jmap-muted">暂无符合条件的山峰。</p>
                )}
              </div>
            )}

            {navState.mapLayer !== 'peaks' && !activePeakRoute && (
              <div>
                <div className="jmap-list-heading">
                  <span>村庄与自然村</span>
                  <span>{visibleVillages.length}</span>
                </div>
                {visibleVillages.length > 0 ? (
                  <div className="jmap-index-rows">
                    {visibleVillages.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        data-testid={`jmap-culture-village-row-${v.id}`}
                        className={`jmap-index-row${displayedVillage?.id === v.id ? ' is-selected' : ''}`}
                        onClick={() => selectVillage(v.id)}
                      >
                        <span>⌂</span>
                        <span>{v.name}</span>
                        <small>{v.archives.length}故事</small>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="jmap-muted">暂无符合条件的村庄。</p>
                )}
              </div>
            )}
          </div>
        </aside>

        <section className="jmap-schematic-col" aria-label="九华文化故事示意图">
          <div className="jmap-schematic-top">
            <span>点山峰，也可以点村庄（故事示意图，不作实地导航）</span>
            <button
              type="button"
              className="jmap-link-btn"
              onClick={() => setInfoOpen((v) => !v)}
            >
              {infoOpen ? '收起说明' : '读图说明 ⓘ'}
            </button>
          </div>

          {infoOpen && (
            <div className="jmap-notice-box" style={{ marginBottom: 10 }}>
              用“山与村 / 看山 / 逛村”切换入口，点一个地方听故事、看看山野、猜一个小问题。喜欢的故事可收藏到「我的小册子」。
            </div>
          )}

          {(activePeakRoute || activeVillageRoute) && (
            <div className="jmap-active-route-bar" data-testid="jmap-active-route-bar">
              <span>
                故事串游 ·{' '}
                {activePeakRoute
                  ? CULTURE_DATA.visitor.routeCopy[activePeakRoute.id]?.title || activePeakRoute.title
                  : activeVillageRoute?.title}
              </span>
              <button
                type="button"
                className="jmap-link-btn"
                onClick={() =>
                  onChangeNavState((prev) => ({
                    ...prev,
                    peakRouteId: null,
                    villageRouteId: null,
                    mapLayer: 'all',
                  }))
                }
              >
                退出串游 ×
              </button>
            </div>
          )}

          <div className="jmap-schematic-canvas">
            <div className="jmap-schematic-inscription">
              <span>九华山乡</span>
              <small>STORIES &amp; VILLAGES</small>
            </div>
            {navState.mapLayer === 'all' && (
              <div className="jmap-schematic-groups" aria-hidden="true">
                <span className="is-peaks">九峰的故事</span>
                <span className="is-villages">村里的生活</span>
              </div>
            )}

            <div
              className="jmap-schematic-world"
              style={{ transform: `scale(${effectiveZoom})` }}
            >
              <MapContourArt />
              {routePathD && (
                <svg
                  className="jmap-route-svg"
                  viewBox="0 0 1000 800"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d={routePathD}
                    fill="none"
                    stroke="#b87843"
                    strokeWidth="3"
                    strokeDasharray="7 8"
                  />
                </svg>
              )}

              {visiblePeaks.map((p) => {
                const pos = getMapPosition(p, 'peak', navState.mapLayer);
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`jmap-map-peak-${p.id}`}
                    className={`jmap-pin jmap-pin--peak${activePeak?.id === p.id ? ' is-selected' : ''}`}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    onClick={() => selectPeak(p.id)}
                  >
                    <span className="jmap-pin__badge">{p.id}</span>
                    <span className="jmap-pin__name">{p.name}</span>
                  </button>
                );
              })}

              {visibleVillages.map((v) => {
                const pos = getMapPosition(v, 'village', navState.mapLayer);
                return (
                  <button
                    key={v.id}
                    type="button"
                    data-testid={`jmap-map-village-${v.id}`}
                    className={`jmap-pin jmap-pin--village${displayedVillage?.id === v.id ? ' is-selected' : ''}`}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    onClick={() => selectVillage(v.id)}
                  >
                    <span className="jmap-pin__badge" aria-hidden="true">
                      ⌂
                    </span>
                    <span className="jmap-pin__name">{v.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="jmap-zoom-controls" aria-label="地图缩放">
              <button
                type="button"
                data-testid="jmap-zoom-in"
                disabled={effectiveZoom >= zoomLimit}
                aria-label="放大地图"
                onClick={() => setZoom((z) => Math.min(zoomLimit, +(z + 0.2).toFixed(1)))}
              >
                ＋
              </button>
              <button
                type="button"
                data-testid="jmap-zoom-out"
                disabled={effectiveZoom <= 1}
                aria-label="缩小地图"
                onClick={() => setZoom((z) => Math.max(1, +(z - 0.2).toFixed(1)))}
              >
                −
              </button>
              <button
                type="button"
                data-testid="jmap-zoom-reset"
                aria-label="复位地图"
                onClick={() => setZoom(1)}
              >
                ⌾
              </button>
            </div>
          </div>

          <div className="jmap-schematic-foot">
            <div className="jmap-legend">
              <span>
                <i className="is-peak" /> 山峰
              </span>
              <span>
                <i className="is-village" /> 村庄／自然村
              </span>
            </div>
            <span className="jmap-mono" data-testid="jmap-zoom-label">
              {Math.round(effectiveZoom * 100)}%
            </span>
          </div>
        </section>

        <aside className="jmap-story-panel" data-testid="jmap-culture-story-panel">
          {displayedVillage ? (
            <>
              <div className="jmap-story-banner jmap-story-banner--village">
                <div className="jmap-story-banner__meta">
                  <span className="jmap-mono">村庄故事入口</span>
                  <span className="jmap-tag">{displayedVillage.kind}</span>
                </div>
                <h3>{displayedVillage.name}</h3>
                <p>{displayedVillage.intro}</p>
                {linkedResourceVillage && (
                  <button
                    type="button"
                    className="jmap-btn jmap-btn--sun jmap-btn--sm"
                    data-testid="jmap-jump-to-resource"
                    style={{ marginTop: 10 }}
                    onClick={() => onOpenResourceVillage(linkedResourceVillage)}
                  >
                    查看「{linkedResourceVillage.name}」民宿/农房/工匠实用资源 →
                  </button>
                )}
              </div>

              <div className="jmap-story-pills" style={{ marginTop: 12 }}>
                {villageStoryIds.map((sid) => {
                  const s = getArchive(sid);
                  if (!s) return null;
                  return (
                    <button
                      key={sid}
                      type="button"
                      className={`jmap-story-pill${activeVillageStory?.id === sid ? ' is-active' : ''}`}
                      onClick={() =>
                        onChangeNavState((prev) => ({
                          ...prev,
                          villageStoryId: sid,
                        }))
                      }
                    >
                      {s.visitor.hook}
                    </button>
                  );
                })}
              </div>

              {activeVillageStory && (
                <div className="jmap-story-panel__body">
                  <h4>{activeVillageStory.visitor.hook}</h4>
                  {getStoryPhotos(activeVillageStory).length > 0 && (
                    <div className="jmap-photo-grid">
                      {getStoryPhotos(activeVillageStory).map((photo) => (
                        <figure key={photo.id} className="jmap-photo-figure">
                          <button
                            type="button"
                            className="jmap-photo-thumb"
                            onClick={() =>
                              onOpenLightbox({
                                title: photo.caption,
                                src: photo.src,
                                alt: photo.alt,
                                credit: photo.credit,
                                date: photo.date,
                                sourcePage: photo.sourcePage,
                                originalUrl: photo.originalUrl,
                                refs: photo.refs,
                                rights: photo.rights,
                              })
                            }
                          >
                            <img src={photo.src} alt={photo.alt} loading="lazy" />
                            <span>放大 ↗</span>
                          </button>
                          <figcaption>{photo.caption}</figcaption>
                        </figure>
                      ))}
                    </div>
                  )}

                  {activeVillageStory.visitor.poem && (
                    <figure className="jmap-poem-card">
                      <figcaption>
                        <span>读两句诗</span>
                        <cite>
                          {activeVillageStory.visitor.poem.author} · 《
                          {activeVillageStory.visitor.poem.title}》节选
                        </cite>
                      </figcaption>
                      <blockquote>
                        {activeVillageStory.visitor.poem.lines.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </blockquote>
                    </figure>
                  )}

                  {activeVillageStory.visitor.story.map((para, idx) => (
                    <p key={idx} className="jmap-paragraph">
                      {para}
                    </p>
                  ))}

                  {activeVillageStory.visitor.fun && (
                    <div className="jmap-extras">
                      <details className="jmap-extra-box">
                        <summary>一个小发现 · {activeVillageStory.visitor.fun.look.title}</summary>
                        <p>{activeVillageStory.visitor.fun.look.text}</p>
                      </details>
                      <details className="jmap-extra-box">
                        <summary>猜猜看 · 故事里的小问题</summary>
                        <div className="jmap-quiz">
                          <p className="jmap-quiz__q">
                            {activeVillageStory.visitor.fun.quiz.question}
                          </p>
                          <div className="jmap-quiz__opts">
                            {activeVillageStory.visitor.fun.quiz.options.map((opt, idx) => {
                              const chosen = archiveQuizAnswers[activeVillageStory.id];
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  className={`jmap-quiz__opt${chosen === idx ? ' is-chosen' : ''}`}
                                  onClick={() =>
                                    setArchiveQuizAnswers((prev) => ({
                                      ...prev,
                                      [activeVillageStory.id]: idx,
                                    }))
                                  }
                                >
                                  <span>{String.fromCharCode(65 + idx)}</span>
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {archiveQuizAnswers[activeVillageStory.id] !== undefined && (
                            <div className="jmap-quiz__ans">
                              <strong>
                                {archiveQuizAnswers[activeVillageStory.id] ===
                                activeVillageStory.visitor.fun.quiz.correct
                                  ? '答对啦！'
                                  : `这则故事里的答案是“${activeVillageStory.visitor.fun.quiz.options[activeVillageStory.visitor.fun.quiz.correct]}”。`}
                              </strong>
                              <p>{activeVillageStory.visitor.fun.quiz.answer}</p>
                            </div>
                          )}
                        </div>
                      </details>
                    </div>
                  )}

                  <button
                    type="button"
                    className="jmap-link-btn"
                    onClick={() => onOpenArchive(activeVillageStory.id, true)}
                  >
                    打开完整故事 ↗
                  </button>

                  {activeVillageStory.visitor.refs.length > 0 && (
                    <details className="jmap-extra-box" style={{ marginTop: 10 }}>
                      <summary>延伸阅读</summary>
                      {renderSourceChips(activeVillageStory.visitor.refs)}
                    </details>
                  )}
                </div>
              )}

              <div className="jmap-story-paging">
                <button
                  type="button"
                  className="jmap-link-btn"
                  disabled={visibleVillages.findIndex((v) => v.id === displayedVillage.id) <= 0}
                  onClick={() => {
                    const idx = visibleVillages.findIndex((v) => v.id === displayedVillage.id);
                    if (idx > 0) selectVillage(visibleVillages[idx - 1].id);
                  }}
                >
                  ← 上一个村
                </button>
                <span>
                  {visibleVillages.findIndex((v) => v.id === displayedVillage.id) + 1} /{' '}
                  {visibleVillages.length}
                </span>
                <button
                  type="button"
                  className="jmap-link-btn"
                  disabled={
                    visibleVillages.findIndex((v) => v.id === displayedVillage.id) >=
                    visibleVillages.length - 1
                  }
                  onClick={() => {
                    const idx = visibleVillages.findIndex((v) => v.id === displayedVillage.id);
                    if (idx >= 0 && idx < visibleVillages.length - 1) {
                      selectVillage(visibleVillages[idx + 1].id);
                    }
                  }}
                >
                  下一个村 →
                </button>
              </div>

              <div className="jmap-story-card__actions">
                <button
                  type="button"
                  className="jmap-btn jmap-btn--primary jmap-btn--sm"
                  onClick={() => onCollectStories(displayedVillage.archives)}
                >
                  {displayedVillage.archives.every((id) => collectedIds.has(id))
                    ? '✓ 这组故事已收藏'
                    : '＋ 收藏这个村的故事'}
                </button>
                <button type="button" className="jmap-link-btn" onClick={onGoZine}>
                  看看我的收藏 ↗
                </button>
              </div>
            </>
          ) : activePeak ? (
            <>
              <div className="jmap-story-banner">
                <div className="jmap-story-banner__meta">
                  <span className="jmap-mono">九峰故事 {activePeak.id} / 09</span>
                </div>
                <h3>{activePeak.name}</h3>
                {activePeak.aliases.length > 0 && (
                  <p className="jmap-aliases">{activePeak.aliases.join(' / ')}</p>
                )}
                <p className="jmap-story-banner__hook">{activePeak.visitor.hook}</p>
              </div>

              <div className="jmap-segmented" role="tablist" style={{ marginTop: 12 }}>
                {([
                  ['story', '听故事'],
                  ['nature', '看看山野'],
                  ['clues', '猜猜看'],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    data-testid={`jmap-peak-tab-${key}`}
                    aria-selected={storyTab === key}
                    className={storyTab === key ? 'is-active' : ''}
                    onClick={() => setStoryTab(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="jmap-story-panel__body">
                {storyTab === 'story' && (
                  <>
                    <p className="jmap-story-card__intro">{activePeak.visitor.intro}</p>
                    {getStoryPhotos(activePeak).length > 0 && (
                      <div className="jmap-photo-grid">
                        {getStoryPhotos(activePeak).map((photo) => (
                          <figure key={photo.id} className="jmap-photo-figure">
                            <button
                              type="button"
                              className="jmap-photo-thumb"
                              onClick={() =>
                                onOpenLightbox({
                                  title: photo.caption,
                                  src: photo.src,
                                  alt: photo.alt,
                                  credit: photo.credit,
                                  date: photo.date,
                                  sourcePage: photo.sourcePage,
                                  originalUrl: photo.originalUrl,
                                  refs: photo.refs,
                                  rights: photo.rights,
                                })
                              }
                            >
                              <img src={photo.src} alt={photo.alt} loading="lazy" />
                              <span>放大 ↗</span>
                            </button>
                            <figcaption>{photo.caption}</figcaption>
                          </figure>
                        ))}
                      </div>
                    )}
                    {activePeak.visitor.poem && (
                      <figure className="jmap-poem-card">
                        <figcaption>
                          <span>读两句诗</span>
                          <cite>
                            {activePeak.visitor.poem.author} · 《{activePeak.visitor.poem.title}》节选
                          </cite>
                        </figcaption>
                        <blockquote>
                          {activePeak.visitor.poem.lines.map((line) => (
                            <p key={line}>{line}</p>
                          ))}
                        </blockquote>
                      </figure>
                    )}
                    {activePeak.visitor.story.map((para, idx) => (
                      <p key={idx} className="jmap-paragraph">
                        {para}
                      </p>
                    ))}
                    {activePeak.visitor.takeaway && (
                      <p className="jmap-takeaway">{activePeak.visitor.takeaway}</p>
                    )}
                    {activePeak.visitor.refs.length > 0 && (
                      <details className="jmap-extra-box">
                        <summary>延伸阅读</summary>
                        {renderSourceChips(activePeak.visitor.refs)}
                      </details>
                    )}
                  </>
                )}

                {storyTab === 'nature' && (
                  <>
                    <h4>{activePeak.visitor.look.title}</h4>
                    <p className="jmap-paragraph">{activePeak.visitor.look.text}</p>
                    <p className="jmap-muted">沿允许通行的地方观察，不采集、不进入废屋。</p>
                  </>
                )}

                {storyTab === 'clues' && (
                  <div className="jmap-quiz" data-testid="jmap-peak-quiz">
                    <p className="jmap-eyebrow">一个小问题</p>
                    <p className="jmap-quiz__q">{activePeak.visitor.quiz.question}</p>
                    <div className="jmap-quiz__opts">
                      {activePeak.visitor.quiz.options.map((opt, idx) => {
                        const chosen = peakQuizAnswers[activePeak.id];
                        return (
                          <button
                            key={opt}
                            type="button"
                            data-testid={`jmap-peak-quiz-opt-${idx}`}
                            className={`jmap-quiz__opt${chosen === idx ? ' is-chosen' : ''}`}
                            onClick={() =>
                              setPeakQuizAnswers((prev) => ({ ...prev, [activePeak.id]: idx }))
                            }
                          >
                            <span>{String.fromCharCode(65 + idx)}</span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {peakQuizAnswers[activePeak.id] !== undefined && (
                      <div className="jmap-quiz__ans" data-testid="jmap-peak-quiz-feedback">
                        <strong>
                          {peakQuizAnswers[activePeak.id] === activePeak.visitor.quiz.correct
                            ? '答对啦！'
                            : `这个故事里，答案是“${activePeak.visitor.quiz.options[activePeak.visitor.quiz.correct]}”。`}
                        </strong>
                        <p>{activePeak.visitor.quiz.answer}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="jmap-story-paging">
                <button
                  type="button"
                  className="jmap-link-btn"
                  disabled={visiblePeaks.findIndex((p) => p.id === activePeak.id) <= 0}
                  onClick={() => {
                    const idx = visiblePeaks.findIndex((p) => p.id === activePeak.id);
                    if (idx > 0) selectPeak(visiblePeaks[idx - 1].id);
                  }}
                >
                  ← 上一座
                </button>
                <span>
                  {visiblePeaks.findIndex((p) => p.id === activePeak.id) + 1} / {visiblePeaks.length}
                </span>
                <button
                  type="button"
                  className="jmap-link-btn"
                  disabled={
                    visiblePeaks.findIndex((p) => p.id === activePeak.id) >= visiblePeaks.length - 1
                  }
                  onClick={() => {
                    const idx = visiblePeaks.findIndex((p) => p.id === activePeak.id);
                    if (idx >= 0 && idx < visiblePeaks.length - 1) {
                      selectPeak(visiblePeaks[idx + 1].id);
                    }
                  }}
                >
                  下一座 →
                </button>
              </div>

              {activePeak.archives.length > 0 && (
                <div className="jmap-related-box">
                  <p className="jmap-filter-label">还有这些故事</p>
                  <div className="jmap-related-links">
                    {activePeak.archives.map((aid) => {
                      const ar = getArchive(aid);
                      if (!ar) return null;
                      return (
                        <button
                          key={aid}
                          type="button"
                          onClick={() => onOpenArchive(aid, true)}
                        >
                          <span>{ar.visitor.hook}</span>
                          <span>↗</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="jmap-story-card__actions">
                <button
                  type="button"
                  className="jmap-btn jmap-btn--primary jmap-btn--sm"
                  data-testid="jmap-collect-peak-btn"
                  onClick={() => onCollectStories([activePeak.id])}
                >
                  {collectedIds.has(activePeak.id) ? '✓ 已收藏到小册子' : '＋ 收藏到小册子'}
                </button>
                <button type="button" className="jmap-link-btn" onClick={onGoZine}>
                  看看我的收藏 ↗
                </button>
              </div>
            </>
          ) : (
            <div className="jmap-empty-box">
              <h3>暂无匹配的地点</h3>
              <p>试着减少一个筛选条件，或者换个关键词。</p>
              <button type="button" className="jmap-btn jmap-btn--primary" onClick={resetFilters}>
                查看全部山与村
              </button>
            </div>
          )}
        </aside>
      </section>

      <div className="jmap-after-bar">
        <span>故事听不够？沿着村庄或九峰，挑一组串游继续看。</span>
        <button type="button" className="jmap-btn jmap-btn--ghost" onClick={onGoRoutes}>
          去故事串游 ↗
        </button>
      </div>
    </div>
  );
};

export default CultureExploreView;
