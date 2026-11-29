import React from 'react';
import {
  CULTURE_DATA,
  getArchive,
  getCultureVillage,
  getPeak,
  getVillageEntryStory,
} from './jiuhuaModel';

interface RoutesJourneyViewProps {
  onStartVillageRoute: (routeId: string, startVillageId?: string) => void;
  onStartPeakRoute: (routeId: string) => void;
  onOpenPeak: (peakId: string) => void;
  onOpenArchive: (archiveId: string) => void;
  onCollectStories: (ids: string[]) => void;
  onGoArchives: () => void;
}

const RoutesJourneyView: React.FC<RoutesJourneyViewProps> = ({
  onStartVillageRoute,
  onStartPeakRoute,
  onOpenPeak,
  onOpenArchive,
  onCollectStories,
  onGoArchives,
}) => {
  return (
    <div className="jmap-routes-view" data-testid="jmap-view-routes">
      <div className="jmap-subview-head">
        <div>
          <p className="jmap-eyebrow">STORY JOURNEYS · 故事串游</p>
          <h2>沿着好奇心，再听三个故事。</h2>
          <p>
            可以从村庄出发，也可以从山峰出发。把老屋、茶香、春神和山中日常串在一起（按故事串联，不作徒步导航）。
          </p>
        </div>
      </div>

      <h3 className="jmap-group-title">从村庄开始（7 条串游）</h3>
      <div className="jmap-route-grid">
        {CULTURE_DATA.villageRoutes.map((route) => (
          <article key={route.id} className="jmap-route-card">
            <div className="jmap-route-card__badge">
              <span>⌂</span>
              <small>村庄串游</small>
            </div>
            <div className="jmap-route-card__content">
              <h4>{route.title}</h4>
              <p className="jmap-route-card__sub">{route.subtitle}</p>
              <p className="jmap-paragraph">{route.intro}</p>
              <ol className="jmap-route-stops">
                {route.villages.map((vid, idx) => {
                  const v = getCultureVillage(vid);
                  if (!v) return null;
                  const entryStory = getArchive(getVillageEntryStory(v, route.id));
                  return (
                    <li key={vid}>
                      <span className="jmap-mono">0{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => onStartVillageRoute(route.id, vid)}
                      >
                        <strong>{v.name}</strong>
                        <small>{entryStory?.visitor.hook || v.intro} ↗</small>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="jmap-route-card__actions">
                <button
                  type="button"
                  className="jmap-btn jmap-btn--primary jmap-btn--sm"
                  data-testid={`jmap-start-vroute-${route.id}`}
                  onClick={() => onStartVillageRoute(route.id)}
                >
                  从第一个村的故事开始 ↗
                </button>
                <button
                  type="button"
                  className="jmap-btn jmap-btn--sm"
                  onClick={() =>
                    onCollectStories(
                      route.villages.flatMap((id) => getCultureVillage(id)?.archives || []),
                    )
                  }
                >
                  ＋ 整组收藏到小册子
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <h3 className="jmap-group-title">从九峰开始（4 条串游）</h3>
      <div className="jmap-route-grid">
        {CULTURE_DATA.routes.map((route) => {
          const copy = CULTURE_DATA.visitor.routeCopy[route.id];
          return (
            <article key={route.id} className="jmap-route-card">
              <div className="jmap-route-card__badge jmap-route-card__badge--peak">
                <span>{route.id}</span>
                <small>九峰串游</small>
              </div>
              <div className="jmap-route-card__content">
                <h4>{copy?.title || route.title}</h4>
                <p className="jmap-route-card__sub">{copy?.subtitle || route.subtitle}</p>
                <p className="jmap-paragraph">{copy?.intro || route.prompt}</p>
                <ol className="jmap-route-stops">
                  {route.peaks.map((pid, idx) => {
                    const p = getPeak(pid);
                    if (!p) return null;
                    return (
                      <li key={pid}>
                        <span className="jmap-mono">0{idx + 1}</span>
                        <button type="button" onClick={() => onOpenPeak(pid)}>
                          <strong>{p.visitor.hook}</strong>
                          <small>{p.name} ↗</small>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <div className="jmap-route-card__actions">
                  <button
                    type="button"
                    className="jmap-btn jmap-btn--primary jmap-btn--sm"
                    data-testid={`jmap-start-proute-${route.id}`}
                    onClick={() => onStartPeakRoute(route.id)}
                  >
                    从第一个山峰故事开始 ↗
                  </button>
                  <button
                    type="button"
                    className="jmap-btn jmap-btn--sm"
                    onClick={() => onCollectStories([...route.peaks, ...route.archives])}
                  >
                    ＋ 山峰与村庄故事一起收藏
                  </button>
                </div>
                {route.archives.length > 0 && (
                  <details className="jmap-extra-box" style={{ marginTop: 10 }}>
                    <summary>关联的村庄故事（{route.archives.length}）</summary>
                    <div className="jmap-related-links">
                      {route.archives.map((aid) => {
                        const a = getArchive(aid);
                        if (!a) return null;
                        return (
                          <button key={aid} type="button" onClick={() => onOpenArchive(aid)}>
                            <span>{a.visitor.hook}</span>
                            <span>↗</span>
                          </button>
                        );
                      })}
                    </div>
                  </details>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="jmap-after-bar">
        <span>认一认村里的门楼，听一听溪水，看看一棵树。</span>
        <button type="button" className="jmap-btn jmap-btn--ghost" onClick={onGoArchives}>
          还有更多 50 篇山乡故事 ↗
        </button>
      </div>
    </div>
  );
};

export default RoutesJourneyView;
