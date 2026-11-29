import React, { useMemo, useState } from 'react';
import {
  CULTURE_DATA,
  estimateReadSeconds,
  filterArchives,
  getArchive,
  getPeak,
  getSource,
  getStoryPhotos,
} from './jiuhuaModel';
import {
  VillageResourceRecord,
  findResourceVillageByCultureVillageId,
} from './villageResourcesData';
import { LightboxPayload } from './PhotoLightbox';

interface StoriesArchiveViewProps {
  selectedArchiveId: string;
  canReturnToExplore: boolean;
  collectedIds: Set<string>;
  onSelectArchive: (archiveId: string) => void;
  onReturnToExplore: () => void;
  onOpenCultureVillage: (cultureVillageId: string) => void;
  onOpenPeak: (peakId: string) => void;
  onOpenResourceVillage: (village: VillageResourceRecord) => void;
  onOpenSource: (sourceId: string) => void;
  onOpenLightbox: (payload: LightboxPayload) => void;
  onCollectStory: (ids: string[]) => void;
  onGoZine: () => void;
}

const StoriesArchiveView: React.FC<StoriesArchiveViewProps> = ({
  selectedArchiveId,
  canReturnToExplore,
  collectedIds,
  onSelectArchive,
  onReturnToExplore,
  onOpenCultureVillage,
  onOpenPeak,
  onOpenResourceVillage,
  onOpenSource,
  onOpenLightbox,
  onCollectStory,
  onGoZine,
}) => {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const visible = useMemo(() => filterArchives(category, query), [category, query]);
  const active = useMemo(
    () => visible.find((p) => p.id === selectedArchiveId) || visible[0] || null,
    [visible, selectedArchiveId],
  );

  const originVillages = useMemo(() => {
    if (!active) return [];
    return CULTURE_DATA.villages.filter((v) => v.archives.includes(active.id));
  }, [active]);

  const linkedResourceVillages = useMemo(() => {
    const map = new Map<string, VillageResourceRecord>();
    originVillages.forEach((cv) => {
      const rv = findResourceVillageByCultureVillageId(cv.id);
      if (rv) map.set(rv.id, rv);
    });
    return Array.from(map.values());
  }, [originVillages]);

  return (
    <div className="jmap-archives-view" data-testid="jmap-view-archives">
      <div className="jmap-subview-head">
        <div>
          <p className="jmap-eyebrow">JIUHUA STORIES · 山乡故事</p>
          <h2>山里村里，有诗也有故事。</h2>
          <p>从灯笼、桂树、茶杯读到神仙和古诗。一个地方一张卡，把喜欢的画面慢慢收起来。</p>
        </div>
        <div className="jmap-subview-head__tools">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索村庄、物件或故事"
            aria-label="搜索山乡故事"
            data-testid="jmap-archive-search"
          />
          <span className="jmap-mono" data-testid="jmap-archive-count">
            {visible.length} / {CULTURE_DATA.archives.length} 个故事
          </span>
        </div>
      </div>

      <div className="jmap-filter-pills" role="group" aria-label="故事分类筛选">
        {CULTURE_DATA.categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            data-testid={`jmap-archive-cat-${cat.id}`}
            aria-pressed={category === cat.id}
            className={`jmap-pill-btn${category === cat.id ? ' is-active' : ''}`}
            onClick={() => setCategory(cat.id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="jmap-archive-layout">
        <div className="jmap-archive-list" data-testid="jmap-archive-list">
          {visible.length === 0 ? (
            <div className="jmap-empty-box">
              <h3>暂时没有匹配的故事</h3>
              <p>减少一个筛选条件，或换个关键词。</p>
              <button
                type="button"
                className="jmap-btn jmap-btn--primary"
                onClick={() => {
                  setCategory('all');
                  setQuery('');
                }}
              >
                查看全部故事
              </button>
            </div>
          ) : (
            visible.map((p) => (
              <button
                key={p.id}
                type="button"
                data-testid={`jmap-archive-row-${p.id}`}
                className={`jmap-archive-row${active?.id === p.id ? ' is-selected' : ''}`}
                onClick={() => onSelectArchive(p.id)}
              >
                <strong>{p.visitor.hook}</strong>
                <span>{p.name}</span>
              </button>
            ))
          )}
        </div>

        <article className="jmap-archive-detail" data-testid="jmap-archive-detail">
          {!active ? (
            <div className="jmap-empty-box">
              <p>换一个关键词，继续找故事。</p>
            </div>
          ) : (
            <>
              {canReturnToExplore && (
                <button
                  type="button"
                  className="jmap-link-btn"
                  style={{ marginBottom: 8 }}
                  onClick={onReturnToExplore}
                >
                  ← 返回刚才的文化地图位置
                </button>
              )}

              <div className="jmap-archive-detail__head">
                <p className="jmap-eyebrow">{active.name}</p>
                <h3>{active.visitor.hook}</h3>
                <p className="jmap-story-card__intro">{active.visitor.intro}</p>
                <span className="jmap-meta-pill">约 {estimateReadSeconds(active)} 秒读完</span>
              </div>

              {getStoryPhotos(active).length > 0 && (
                <div className="jmap-photo-grid">
                  {getStoryPhotos(active).map((photo) => (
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

              {active.visitor.poem && (
                <figure className="jmap-poem-card">
                  <figcaption>
                    <span>读两句诗</span>
                    <cite>
                      {active.visitor.poem.author} · 《{active.visitor.poem.title}》节选
                    </cite>
                  </figcaption>
                  <blockquote>
                    {active.visitor.poem.lines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </blockquote>
                </figure>
              )}

              {active.visitor.story.map((para, idx) => (
                <p key={idx} className="jmap-paragraph">
                  {para}
                </p>
              ))}

              {active.visitor.fun && (
                <div className="jmap-extras">
                  <details className="jmap-extra-box">
                    <summary>一个小发现 · {active.visitor.fun.look.title}</summary>
                    <p>{active.visitor.fun.look.text}</p>
                  </details>
                  <details className="jmap-extra-box">
                    <summary>猜猜看 · 故事里的小问题</summary>
                    <div className="jmap-quiz">
                      <p className="jmap-quiz__q">{active.visitor.fun.quiz.question}</p>
                      <div className="jmap-quiz__opts">
                        {active.visitor.fun.quiz.options.map((opt, idx) => {
                          const chosen = quizAnswers[active.id];
                          return (
                            <button
                              key={opt}
                              type="button"
                              className={`jmap-quiz__opt${chosen === idx ? ' is-chosen' : ''}`}
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [active.id]: idx }))
                              }
                            >
                              <span>{String.fromCharCode(65 + idx)}</span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {quizAnswers[active.id] !== undefined && (
                        <div className="jmap-quiz__ans">
                          <strong>
                            {quizAnswers[active.id] === active.visitor.fun.quiz.correct
                              ? '答对啦！'
                              : `这则故事里的答案是“${active.visitor.fun.quiz.options[active.visitor.fun.quiz.correct]}”。`}
                          </strong>
                          <p>{active.visitor.fun.quiz.answer}</p>
                        </div>
                      )}
                    </div>
                  </details>
                </div>
              )}

              {active.visitor.refs.length > 0 && (
                <details className="jmap-extra-box" style={{ marginTop: 12 }}>
                  <summary>延伸阅读（{active.visitor.refs.length}）</summary>
                  <div className="jmap-source-chips">
                    {active.visitor.refs.map((refId) => {
                      const s = getSource(refId);
                      if (!s) return null;
                      return s.url ? (
                        <a
                          key={refId}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="jmap-source-chip"
                        >
                          {s.title} ↗
                        </a>
                      ) : (
                        <button
                          key={refId}
                          type="button"
                          className="jmap-source-chip"
                          onClick={() => onOpenSource(refId)}
                        >
                          {s.title}
                        </button>
                      );
                    })}
                  </div>
                </details>
              )}

              {active.storyLinks && active.storyLinks.length > 0 && (
                <div className="jmap-related-box">
                  <p className="jmap-filter-label">还有这些故事</p>
                  <div className="jmap-related-links">
                    {active.storyLinks.map((sid) => {
                      const st = getArchive(sid);
                      if (!st) return null;
                      return (
                        <button key={sid} type="button" onClick={() => onSelectArchive(sid)}>
                          <span>{st.visitor.hook}</span>
                          <span>↗</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {(originVillages.length > 0 || linkedResourceVillages.length > 0 || active.related.length > 0) && (
                <div className="jmap-cross-links">
                  {originVillages.map((cv) => (
                    <button
                      key={cv.id}
                      type="button"
                      className="jmap-chip-btn"
                      onClick={() => onOpenCultureVillage(cv.id)}
                    >
                      ⌂ {cv.name}（文化地图 ↗）
                    </button>
                  ))}
                  {linkedResourceVillages.map((rv) => (
                    <button
                      key={rv.id}
                      type="button"
                      className="jmap-chip-btn jmap-chip-btn--accent"
                      onClick={() => onOpenResourceVillage(rv)}
                    >
                      查看「{rv.name}」在地实用资源 →
                    </button>
                  ))}
                  {active.related.map((pid) => {
                    const pk = getPeak(pid);
                    if (!pk) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        className="jmap-chip-btn"
                        onClick={() => onOpenPeak(pid)}
                      >
                        ▲ {pk.name} ↗
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="jmap-story-card__actions">
                <button
                  type="button"
                  className="jmap-btn jmap-btn--primary"
                  data-testid="jmap-collect-archive-btn"
                  onClick={() => onCollectStory([active.id])}
                >
                  {collectedIds.has(active.id) ? '✓ 已收藏到小册子' : '＋ 收藏到小册子'}
                </button>
                <button type="button" className="jmap-link-btn" onClick={onGoZine}>
                  看看我的收藏 ↗
                </button>
              </div>
            </>
          )}
        </article>
      </div>
    </div>
  );
};

export default StoriesArchiveView;
