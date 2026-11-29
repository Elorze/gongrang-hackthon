import React, { useEffect, useMemo, useState } from 'react';
import { VillageResourceRecord } from './villageResourcesData';
import {
  CultureArchive,
  getCultureVillage,
  getLinkedArchivesForResourceVillage,
  getStoryPhotos,
} from './jiuhuaModel';
import { LightboxPayload } from './PhotoLightbox';

interface VillageDetailDrawerProps {
  village: VillageResourceRecord | null;
  initialTab?: 'resource' | 'culture';
  collectedIds: Set<string>;
  onClose: () => void;
  onCopyPhone: (phone: string, label: string) => void;
  onOpenLightbox: (payload: LightboxPayload) => void;
  onOpenArchive: (archiveId: string) => void;
  onOpenCultureVillage: (cultureVillageId: string) => void;
  onGoCultureMap: () => void;
  onCollectStory: (ids: string[]) => void;
}

const VillageDetailDrawer: React.FC<VillageDetailDrawerProps> = ({
  village,
  initialTab = 'resource',
  collectedIds,
  onClose,
  onCopyPhone,
  onOpenLightbox,
  onOpenArchive,
  onOpenCultureVillage,
  onGoCultureMap,
  onCollectStory,
}) => {
  const [activeTab, setActiveTab] = useState<'resource' | 'culture'>(initialTab);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const linkedArchives = useMemo<CultureArchive[]>(
    () => (village ? getLinkedArchivesForResourceVillage(village) : []),
    [village],
  );

  useEffect(() => {
    setActiveTab(initialTab);
    setSelectedStoryId(linkedArchives[0]?.id || null);
  }, [village?.id, initialTab, linkedArchives]);

  useEffect(() => {
    if (!village) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [village, onClose]);

  if (!village) return null;

  const currentStory =
    linkedArchives.find((a) => a.id === selectedStoryId) || linkedArchives[0] || null;
  const currentStoryPhotos = currentStory ? getStoryPhotos(currentStory) : [];
  const linkedCultureVillages = village.linkedCultureVillageIds
    .map((id) => getCultureVillage(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div
      className="jmap-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${village.name}双面档案`}
      data-testid="jmap-village-drawer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="jmap-drawer">
        <header className="jmap-drawer__head">
          <div>
            <div className="jmap-drawer__eyebrow">
              灵鹫康养组团片区 · {village.pinyin}
            </div>
            <h2 data-testid="jmap-drawer-title">{village.name}</h2>
            <p className="jmap-drawer__sub">{village.locationNote}</p>
          </div>
          <button
            type="button"
            className="jmap-icon-close"
            data-testid="jmap-drawer-close"
            aria-label="关闭档案"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className="jmap-drawer__tabs" role="tablist" aria-label="村庄双面档案切换">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'resource'}
            data-testid="jmap-drawer-tab-resource"
            className={`jmap-drawer__tab${activeTab === 'resource' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('resource')}
          >
            在地实用资源
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'culture'}
            data-testid="jmap-drawer-tab-culture"
            className={`jmap-drawer__tab${activeTab === 'culture' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('culture')}
          >
            关联山乡故事
            <span className="jmap-pill-count">{linkedArchives.length}</span>
          </button>
        </div>

        <div className="jmap-drawer__body">
          {activeTab === 'resource' ? (
            <div className="jmap-drawer__section-stack">
              <section className="jmap-poster-preview">
                <button
                  type="button"
                  className="jmap-poster-preview__btn"
                  data-testid="jmap-drawer-open-poster"
                  onClick={() =>
                    onOpenLightbox({
                      title: `${village.name} · 航拍与在地资源原图`,
                      subtitle: `${village.locationNote} · 灵鹫康养组团片区`,
                      src: village.posterSrc,
                      alt: `${village.name}资源图鉴原图`,
                    })
                  }
                >
                  <img
                    src={village.posterSrc}
                    alt={`${village.name}航拍资源图鉴`}
                    loading="lazy"
                  />
                  <span className="jmap-poster-preview__badge">放大查看高清航拍图鉴 ↗</span>
                </button>
              </section>

              <section className="jmap-info-block">
                <h3>村基本情况</h3>
                <div className="jmap-metrics-grid">
                  <div className="jmap-metric">
                    <span>距乡政府</span>
                    <strong>{village.distanceKm === 0 ? '乡政府所在地' : `${village.distanceKm} 公里`}</strong>
                  </div>
                  {village.areaSqKm !== undefined && (
                    <div className="jmap-metric">
                      <span>村域面积</span>
                      <strong>{village.areaSqKm} km²</strong>
                    </div>
                  )}
                  <div className="jmap-metric">
                    <span>农户 / 小组</span>
                    <strong>{village.households} 户 · {village.groupsCount} 组</strong>
                  </div>
                  <div className="jmap-metric">
                    <span>常住 / 总人口</span>
                    <strong>{village.residentPopulation} / {village.totalPopulation} 人</strong>
                  </div>
                </div>
                <p className="jmap-paragraph">{village.summary}</p>
                {village.highlights.length > 0 && (
                  <div className="jmap-tag-row">
                    <span className="jmap-tag jmap-tag--solid">主导产业：{village.dominantIndustry}</span>
                    {village.highlights.map((h) => (
                      <span key={h} className="jmap-tag">
                        {h}
                      </span>
                    ))}
                  </div>
                )}
              </section>

              <section className="jmap-info-grid-2">
                <div className="jmap-info-block">
                  <h3>闲置农房资源</h3>
                  {village.idleHouses ? (
                    <p className="jmap-highlight-stat">
                      <strong>{village.idleHouses.count} 栋</strong>
                      <span>总面积约 {village.idleHouses.totalAreaSqm} 平方米</span>
                    </p>
                  ) : (
                    <p className="jmap-muted">图鉴暂未标注闲置农房数据</p>
                  )}
                </div>

                <div className="jmap-info-block">
                  <h3>可用土地资源</h3>
                  {village.land ? (
                    <div>
                      <p className="jmap-highlight-stat">
                        <strong>约 {village.land.totalMu} 亩</strong>
                        <span>{village.land.categoryLabel}</span>
                      </p>
                      <ul className="jmap-plot-list">
                        {village.land.plots.map((plot) => (
                          <li key={plot.name}>
                            {plot.name}：约 {plot.areaMu} 亩
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="jmap-muted">图鉴暂未标注可用土地地块</p>
                  )}
                </div>
              </section>

              <section className="jmap-info-block">
                <div className="jmap-info-block__head">
                  <h3>民宿资源</h3>
                  {village.homestays && (
                    <span className="jmap-meta-pill">
                      共 {village.homestays.totalCount} 家 · {village.homestays.totalRooms} 间房 ·{' '}
                      {village.homestays.totalBeds} 床位
                    </span>
                  )}
                </div>
                {village.homestays && village.homestays.items.length > 0 ? (
                  <div className="jmap-contact-list">
                    {village.homestays.items.map((item) => (
                      <div key={item.name} className="jmap-contact-card">
                        <div>
                          <div className="jmap-contact-card__name">
                            <strong>{item.name}</strong>
                            {(item.rooms || item.beds) && (
                              <span className="jmap-contact-card__spec">
                                {item.rooms ? `${item.rooms} 间房` : ''}
                                {item.rooms && item.beds ? ' · ' : ''}
                                {item.beds ? `${item.beds} 床位` : ''}
                              </span>
                            )}
                          </div>
                          <div className="jmap-contact-card__person">
                            {item.contact && <span>联系人：{item.contact}</span>}
                            {item.phone && <span className="jmap-mono">{item.phone}</span>}
                          </div>
                        </div>
                        {item.phone && (
                          <button
                            type="button"
                            className="jmap-copy-btn"
                            data-testid={`jmap-copy-phone-${item.phone}`}
                            onClick={() => onCopyPhone(item.phone!, `${item.name}（${item.contact || '联系人'}）`)}
                          >
                            复制电话
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="jmap-muted">图鉴暂未标注民宿资源</p>
                )}
              </section>

              <section className="jmap-info-block">
                <div className="jmap-info-block__head">
                  <h3>农家乐与餐饮资源</h3>
                  {village.restaurants && (
                    <span className="jmap-meta-pill">共 {village.restaurants.totalCount} 家</span>
                  )}
                </div>
                {village.restaurants ? (
                  village.restaurants.items.length > 0 ? (
                    <div className="jmap-contact-list">
                      {village.restaurants.items.map((item) => (
                        <div key={item.name} className="jmap-contact-card">
                          <div>
                            <div className="jmap-contact-card__name">
                              <strong>{item.name}</strong>
                            </div>
                            <div className="jmap-contact-card__person">
                              {item.contact ? (
                                <span>联系人：{item.contact}</span>
                              ) : (
                                <span className="jmap-muted">图鉴未附联系人</span>
                              )}
                              {item.phone && <span className="jmap-mono">{item.phone}</span>}
                            </div>
                          </div>
                          {item.phone && (
                            <button
                              type="button"
                              className="jmap-copy-btn"
                              data-testid={`jmap-copy-phone-${item.phone}`}
                              onClick={() => onCopyPhone(item.phone!, `${item.name}（${item.contact || '联系人'}）`)}
                            >
                              复制电话
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="jmap-muted">{village.restaurants.note || '图鉴暂未列出具体门店'}</p>
                  )
                ) : (
                  <p className="jmap-muted">图鉴暂未标注农家乐资源</p>
                )}
              </section>

              <section className="jmap-info-block">
                <h3>闲置劳动力与本地工匠</h3>
                <div className="jmap-metrics-grid jmap-metrics-grid--compact">
                  <div className="jmap-metric">
                    <span>本村闲置劳动力</span>
                    <strong>{village.labor.idleLaborCount} 人</strong>
                  </div>
                  <div className="jmap-metric">
                    <span>本村工匠总人数</span>
                    <strong>{village.labor.craftsmanCount} 人</strong>
                  </div>
                </div>
                <div className="jmap-tag-row" style={{ marginTop: 10 }}>
                  {village.labor.skills.map((s) => (
                    <span key={s.skill} className="jmap-tag jmap-tag--craft">
                      {s.skill} {s.count} 人
                    </span>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="jmap-drawer__section-stack" data-testid="jmap-drawer-culture-panel">
              {linkedArchives.length === 0 ? (
                <div className="jmap-empty-box" data-testid="jmap-drawer-culture-empty">
                  <h3>{village.name}的山乡故事正在等待补充</h3>
                  <p>
                    目前《九华文化探索地图》尚未收录{village.name}的独立故事档案。
                    欢迎入乡共创伙伴在走访田野与手艺人时，一起记录这里的新故事。
                  </p>
                  <button
                    type="button"
                    className="jmap-btn jmap-btn--primary"
                    onClick={() => {
                      onClose();
                      onGoCultureMap();
                    }}
                  >
                    先逛逛九峰与其他 16 处村落故事 ↗
                  </button>
                </div>
              ) : (
                <>
                  {village.cultureLinkNote && (
                    <div className="jmap-notice-box">{village.cultureLinkNote}</div>
                  )}

                  {linkedCultureVillages.length > 0 && (
                    <div className="jmap-linked-villages-bar">
                      <span>对应文化村落入口：</span>
                      {linkedCultureVillages.map((cv) => (
                        <button
                          key={cv.id}
                          type="button"
                          className="jmap-chip-btn"
                          onClick={() => {
                            onClose();
                            onOpenCultureVillage(cv.id);
                          }}
                        >
                          ⌂ {cv.name}（在文化地图中打开 ↗）
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="jmap-story-pills" role="tablist" aria-label="选择本村故事">
                    {linkedArchives.map((story) => (
                      <button
                        key={story.id}
                        type="button"
                        className={`jmap-story-pill${currentStory?.id === story.id ? ' is-active' : ''}`}
                        onClick={() => setSelectedStoryId(story.id)}
                      >
                        {story.visitor.hook}
                      </button>
                    ))}
                  </div>

                  {currentStory && (
                    <article className="jmap-story-card" data-testid="jmap-drawer-story-card">
                      <div className="jmap-story-card__eyebrow">{currentStory.name}</div>
                      <h3>{currentStory.visitor.hook}</h3>
                      <p className="jmap-story-card__intro">{currentStory.visitor.intro}</p>

                      {currentStoryPhotos.length > 0 && (
                        <div className="jmap-photo-grid">
                          {currentStoryPhotos.map((photo) => (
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

                      {currentStory.visitor.poem && (
                        <figure className="jmap-poem-card">
                          <figcaption>
                            <span>读两句诗</span>
                            <cite>
                              {currentStory.visitor.poem.author} · 《{currentStory.visitor.poem.title}》节选
                            </cite>
                          </figcaption>
                          <blockquote>
                            {currentStory.visitor.poem.lines.map((line) => (
                              <p key={line}>{line}</p>
                            ))}
                          </blockquote>
                        </figure>
                      )}

                      {currentStory.visitor.story.map((para, idx) => (
                        <p key={idx} className="jmap-paragraph">
                          {para}
                        </p>
                      ))}

                      {currentStory.visitor.fun && (
                        <div className="jmap-extras">
                          <details className="jmap-extra-box">
                            <summary>一个小发现 · {currentStory.visitor.fun.look.title}</summary>
                            <p>{currentStory.visitor.fun.look.text}</p>
                          </details>
                          <details className="jmap-extra-box">
                            <summary>猜猜看 · 故事里的小问题</summary>
                            <div className="jmap-quiz">
                              <p className="jmap-quiz__q">{currentStory.visitor.fun.quiz.question}</p>
                              <div className="jmap-quiz__opts">
                                {currentStory.visitor.fun.quiz.options.map((opt, idx) => {
                                  const chosen = quizAnswers[currentStory.id];
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      className={`jmap-quiz__opt${chosen === idx ? ' is-chosen' : ''}`}
                                      onClick={() =>
                                        setQuizAnswers((prev) => ({
                                          ...prev,
                                          [currentStory.id]: idx,
                                        }))
                                      }
                                    >
                                      <span>{String.fromCharCode(65 + idx)}</span>
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                              {quizAnswers[currentStory.id] !== undefined && (
                                <div className="jmap-quiz__ans">
                                  <strong>
                                    {quizAnswers[currentStory.id] ===
                                    currentStory.visitor.fun.quiz.correct
                                      ? '答对啦！'
                                      : `这则故事里的答案是“${currentStory.visitor.fun.quiz.options[currentStory.visitor.fun.quiz.correct]}”。`}
                                  </strong>
                                  <p>{currentStory.visitor.fun.quiz.answer}</p>
                                </div>
                              )}
                            </div>
                          </details>
                        </div>
                      )}

                      <div className="jmap-story-card__actions">
                        <button
                          type="button"
                          className="jmap-btn jmap-btn--primary"
                          data-testid="jmap-drawer-open-full-story"
                          onClick={() => {
                            onClose();
                            onOpenArchive(currentStory.id);
                          }}
                        >
                          在「山乡故事」中打开全文 ↗
                        </button>
                        <button
                          type="button"
                          className="jmap-btn"
                          onClick={() => onCollectStory([currentStory.id])}
                        >
                          {collectedIds.has(currentStory.id) ? '✓ 已收藏到小册子' : '＋ 收藏到小册子'}
                        </button>
                      </div>
                    </article>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VillageDetailDrawer;
