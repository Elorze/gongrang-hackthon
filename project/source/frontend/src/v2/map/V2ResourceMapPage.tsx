import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SymsoilLogo from '../components/SymsoilLogo';
import {
  CULTURE_DATA,
  ZineEditorState,
  collectZineCards,
  getCultureVillage,
  getVillageEntryStory,
  loadZineFromStorage,
  removeZineCard,
  reorderZineCards,
  saveZineToStorage,
} from './jiuhuaModel';
import { VillageResourceRecord } from './villageResourcesData';
import OverviewResourceView from './OverviewResourceView';
import VillageDetailDrawer from './VillageDetailDrawer';
import CultureExploreView, { CultureExploreNavState } from './CultureExploreView';
import StoriesArchiveView from './StoriesArchiveView';
import RoutesJourneyView from './RoutesJourneyView';
import SourcesReadingView from './SourcesReadingView';
import ZineWorkbenchView from './ZineWorkbenchView';
import PhotoLightbox, { LightboxPayload } from './PhotoLightbox';
import '../community/brain-shell.css';
import './resource-map.css';

export type MapSubView =
  | 'overview'
  | 'culture'
  | 'archives'
  | 'routes'
  | 'sources'
  | 'zine';

const SUB_TABS: { key: MapSubView; label: string }[] = [
  { key: 'overview', label: '全域地图与资源目录' },
  { key: 'culture', label: '文化故事地图' },
  { key: 'archives', label: '山乡故事' },
  { key: 'routes', label: '故事串游' },
  { key: 'sources', label: '延伸阅读' },
  { key: 'zine', label: '我的小册子' },
];

interface ToastState {
  message: string;
  undoEditor?: ZineEditorState;
}

interface V2ResourceMapPageProps {
  guest?: boolean;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below.
  }
  try {
    const input = document.createElement('textarea');
    input.value = text;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand('copy');
    input.remove();
    return ok;
  } catch {
    return false;
  }
}

const V2ResourceMapPage: React.FC<V2ResourceMapPageProps> = ({ guest = false }) => {
  const navigate = useNavigate();
  const [subView, setSubView] = useState<MapSubView>('overview');
  const [drawerVillage, setDrawerVillage] = useState<VillageResourceRecord | null>(null);
  const [drawerInitialTab, setDrawerInitialTab] = useState<'resource' | 'culture'>('resource');
  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);

  const [cultureNav, setCultureNav] = useState<CultureExploreNavState>({
    mapLayer: 'all',
    theme: 'all',
    query: '',
    selectedPeakId: '03',
    selectedVillageId: null,
    villageStoryId: null,
    peakRouteId: null,
    villageRouteId: null,
  });

  const [selectedArchiveId, setSelectedArchiveId] = useState<string>('A01');
  const [returnCultureSnapshot, setReturnCultureSnapshot] =
    useState<CultureExploreNavState | null>(null);
  const [highlightedSourceId, setHighlightedSourceId] = useState<string | null>(null);

  const initialZine = useMemo(() => loadZineFromStorage(), []);
  const [editor, setEditor] = useState<ZineEditorState>(initialZine.state);
  const [canStore, setCanStore] = useState<boolean>(initialZine.canStore);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const pageRef = useRef<HTMLDivElement | null>(null);

  const scrollPageToTop = useCallback(() => {
    pageRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const collectedIds = useMemo(() => new Set(editor.cards.map((c) => c.id)), [editor.cards]);

  useEffect(() => {
    document.title = '资源地图 · 共壤 SYMSOIL';
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string, undoEditor?: ZineEditorState) => {
    setToast({ message, undoEditor });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(
      () => setToast(null),
      undoEditor ? 6500 : 3200,
    );
  }, []);

  const persistEditor = useCallback(
    (next: ZineEditorState) => {
      setEditor(next);
      const ok = saveZineToStorage(next);
      setCanStore(ok);
      if (!ok) {
        showToast('当前浏览器无法本地保存，编辑后请导出备份。');
      }
    },
    [showToast],
  );

  const handleCollectStories = useCallback(
    (ids: string[]) => {
      const before = editor.cards.length;
      const next = collectZineCards(editor, ids);
      persistEditor(next);
      showToast(
        next.cards.length > before
          ? `已收藏到「我的小册子」（新增 ${next.cards.length - before} 篇）`
          : '这组故事已经在你的小册子收藏里了',
      );
    },
    [editor, persistEditor, showToast],
  );

  const handleRemoveCard = useCallback(
    (id: string) => {
      const previous = editor;
      const next = removeZineCard(editor, id);
      persistEditor(next);
      showToast('已移出素材卡', previous);
    },
    [editor, persistEditor, showToast],
  );

  const handleReorderCard = useCallback(
    (id: string, delta: number) => {
      const next = reorderZineCards(editor, id, delta);
      persistEditor(next);
    },
    [editor, persistEditor],
  );

  const handleCopyPhone = useCallback(
    async (phone: string, label: string) => {
      const ok = await copyTextToClipboard(phone);
      showToast(ok ? `已复制 ${label} 电话：${phone}` : `电话：${phone}`);
    },
    [showToast],
  );

  const handleOpenResourceVillage = useCallback(
    (village: VillageResourceRecord, tab: 'resource' | 'culture' = 'resource') => {
      setDrawerInitialTab(tab);
      setDrawerVillage(village);
    },
    [],
  );

  const handleOpenArchive = useCallback(
    (archiveId: string, saveReturnContext = false) => {
      if (saveReturnContext && subView === 'culture') {
        setReturnCultureSnapshot(cultureNav);
      } else if (subView !== 'archives') {
        setReturnCultureSnapshot(null);
      }
      setSelectedArchiveId(archiveId);
      setSubView('archives');
      scrollPageToTop();
    },
    [cultureNav, subView, scrollPageToTop],
  );

  const handleOpenCultureVillage = useCallback((cultureVillageId: string) => {
    const cv = getCultureVillage(cultureVillageId);
    if (!cv) return;
    setCultureNav({
      mapLayer: 'villages',
      theme: 'all',
      query: '',
      selectedPeakId: null,
      selectedVillageId: cultureVillageId,
      villageStoryId: cv.defaultArchive,
      peakRouteId: null,
      villageRouteId: null,
    });
    setSubView('culture');
    scrollPageToTop();
  }, [scrollPageToTop]);

  const handleOpenPeak = useCallback((peakId: string) => {
    setCultureNav({
      mapLayer: 'peaks',
      theme: 'all',
      query: '',
      selectedPeakId: peakId,
      selectedVillageId: null,
      villageStoryId: null,
      peakRouteId: null,
      villageRouteId: null,
    });
    setSubView('culture');
    scrollPageToTop();
  }, [scrollPageToTop]);

  const handleStartVillageRoute = useCallback((routeId: string, startVillageId?: string) => {
    const route = CULTURE_DATA.villageRoutes.find((r) => r.id === routeId);
    if (!route) return;
    const vid =
      startVillageId && route.villages.includes(startVillageId)
        ? startVillageId
        : route.villages[0];
    const v = getCultureVillage(vid);
    if (!v) return;
    setCultureNav({
      mapLayer: 'villages',
      theme: 'all',
      query: '',
      selectedPeakId: null,
      selectedVillageId: vid,
      villageStoryId: getVillageEntryStory(v, routeId),
      peakRouteId: null,
      villageRouteId: routeId,
    });
    setSubView('culture');
    scrollPageToTop();
  }, [scrollPageToTop]);

  const handleStartPeakRoute = useCallback((routeId: string) => {
    const route = CULTURE_DATA.routes.find((r) => r.id === routeId);
    if (!route) return;
    setCultureNav({
      mapLayer: 'peaks',
      theme: 'all',
      query: '',
      selectedPeakId: route.peaks[0] || '01',
      selectedVillageId: null,
      villageStoryId: null,
      peakRouteId: routeId,
      villageRouteId: null,
    });
    setSubView('culture');
    scrollPageToTop();
  }, [scrollPageToTop]);

  const handleOpenSource = useCallback((sourceId: string) => {
    setHighlightedSourceId(sourceId);
    setSubView('sources');
    window.setTimeout(() => {
      document.getElementById(`jmap-source-${sourceId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 60);
  }, []);

  return (
    <div ref={pageRef} className={`jmap-page${guest ? ' jmap-page--guest' : ''}`} data-testid="resource-map-page">
      {guest && (
        <header className="brain-topbar jmap-guest-topbar" data-testid="jmap-guest-topbar">
          <div className="brain-topbar__brand">
            <SymsoilLogo variant="lockup" tone="green" height={30} />
            <span className="jmap-guest-topbar__divider" aria-hidden="true" />
            <span className="jmap-guest-topbar__title">九华资源地图</span>
          </div>
          <div className="brain-topbar__right">
            <span className="jmap-guest-topbar__note">公开导览视图 · 无需登录即可查阅</span>
            <button
              type="button"
              className="jmap-btn jmap-btn--primary jmap-btn--sm"
              data-testid="jmap-guest-login-btn"
              onClick={() => navigate('/v2/login?next=/v2/map')}
            >
              登录共壤社区
            </button>
          </div>
        </header>
      )}

      <div className="jmap-container">
        <section className="jmap-hero-banner">
          <div>
            <div className="jmap-hero-banner__eyebrow">
              SYMSOIL · 浙江 · 衢州 · 柯城 · 九华乡（灵鹫山）
            </div>
            <h1>九华在地资源地图</h1>
            <p>
              面向新入乡成员与在地伙伴的九华全览窗口：一面查 10 个行政村的民宿、农家乐、闲置农房、可用土地与本地工匠，一面读灵鹫九峰与十六处村落的田野故事。
            </p>
          </div>
          <div className="jmap-hero-banner__pills">
            <span>10 村实用资源图鉴</span>
            <span>9 峰 · 16 村 · 50 篇山乡故事</span>
            <span>11 条故事串游 · 71 份延伸阅读</span>
          </div>
        </section>

        <nav className="jmap-subnav" aria-label="资源地图子视图切换" data-testid="jmap-subnav">
          {SUB_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              data-testid={`jmap-subtab-${tab.key}`}
              aria-current={subView === tab.key ? 'page' : undefined}
              className={`jmap-subnav__btn${subView === tab.key ? ' is-active' : ''}`}
              onClick={() => setSubView(tab.key)}
            >
              <span>{tab.label}</span>
              {tab.key === 'zine' && (
                <span className="jmap-subnav__badge" data-testid="jmap-zine-badge">
                  {editor.cards.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <main className="jmap-main">
          {subView === 'overview' && (
            <OverviewResourceView
              onSelectVillage={handleOpenResourceVillage}
              onCopyPhone={handleCopyPhone}
              onOpenLightbox={setLightbox}
              onGoCultureMap={() => setSubView('culture')}
            />
          )}

          {subView === 'culture' && (
            <CultureExploreView
              navState={cultureNav}
              onChangeNavState={setCultureNav}
              collectedIds={collectedIds}
              onOpenArchive={handleOpenArchive}
              onOpenLightbox={setLightbox}
              onOpenSource={handleOpenSource}
              onCollectStories={handleCollectStories}
              onGoZine={() => setSubView('zine')}
              onGoRoutes={() => setSubView('routes')}
              onOpenResourceVillage={(rv) => handleOpenResourceVillage(rv, 'resource')}
            />
          )}

          {subView === 'archives' && (
            <StoriesArchiveView
              selectedArchiveId={selectedArchiveId}
              canReturnToExplore={Boolean(returnCultureSnapshot)}
              collectedIds={collectedIds}
              onSelectArchive={setSelectedArchiveId}
              onReturnToExplore={() => {
                if (returnCultureSnapshot) {
                  setCultureNav(returnCultureSnapshot);
                  setSubView('culture');
                }
              }}
              onOpenCultureVillage={handleOpenCultureVillage}
              onOpenPeak={handleOpenPeak}
              onOpenResourceVillage={(rv) => handleOpenResourceVillage(rv, 'resource')}
              onOpenSource={handleOpenSource}
              onOpenLightbox={setLightbox}
              onCollectStory={handleCollectStories}
              onGoZine={() => setSubView('zine')}
            />
          )}

          {subView === 'routes' && (
            <RoutesJourneyView
              onStartVillageRoute={handleStartVillageRoute}
              onStartPeakRoute={handleStartPeakRoute}
              onOpenPeak={handleOpenPeak}
              onOpenArchive={(aid) => handleOpenArchive(aid, false)}
              onCollectStories={handleCollectStories}
              onGoArchives={() => setSubView('archives')}
            />
          )}

          {subView === 'sources' && (
            <SourcesReadingView
              highlightedSourceId={highlightedSourceId}
              onOpenArchive={(aid) => handleOpenArchive(aid, false)}
              onOpenPeak={handleOpenPeak}
            />
          )}

          {subView === 'zine' && (
            <ZineWorkbenchView
              editor={editor}
              canStore={canStore}
              onUpdateEditor={persistEditor}
              onRemoveCard={handleRemoveCard}
              onReorderCard={handleReorderCard}
              onOpenArchive={(aid) => handleOpenArchive(aid, false)}
              onOpenPeak={handleOpenPeak}
              onGoExplore={() => setSubView('culture')}
              onToast={(msg) => showToast(msg)}
            />
          )}
        </main>
      </div>

      <VillageDetailDrawer
        village={drawerVillage}
        initialTab={drawerInitialTab}
        collectedIds={collectedIds}
        onClose={() => setDrawerVillage(null)}
        onCopyPhone={handleCopyPhone}
        onOpenLightbox={setLightbox}
        onOpenArchive={(aid) => handleOpenArchive(aid, false)}
        onOpenCultureVillage={handleOpenCultureVillage}
        onGoCultureMap={() => setSubView('culture')}
        onCollectStory={handleCollectStories}
      />

      <PhotoLightbox
        payload={lightbox}
        onClose={() => setLightbox(null)}
        onOpenSource={handleOpenSource}
      />

      {toast && (
        <div className="jmap-toast" role="status" aria-live="polite" data-testid="jmap-toast">
          <span>{toast.message}</span>
          {toast.undoEditor && (
            <button
              type="button"
              className="jmap-toast__undo"
              data-testid="jmap-toast-undo"
              onClick={() => {
                persistEditor(toast.undoEditor!);
                showToast('已恢复素材卡');
              }}
            >
              撤销
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default V2ResourceMapPage;
