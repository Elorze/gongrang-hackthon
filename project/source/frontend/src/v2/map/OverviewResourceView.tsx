import React, { useMemo, useState } from 'react';
import {
  GLOBAL_MAP_IMAGE,
  RESOURCE_FILTER_OPTIONS,
  ResourceFilterCategory,
  VILLAGE_RESOURCES,
  VillageResourceRecord,
  filterResourceVillages,
  getResourceOverviewTotals,
} from './villageResourcesData';
import { getLinkedArchivesForResourceVillage } from './jiuhuaModel';
import { LightboxPayload } from './PhotoLightbox';

interface OverviewResourceViewProps {
  onSelectVillage: (village: VillageResourceRecord, tab?: 'resource' | 'culture') => void;
  onCopyPhone: (phone: string, label: string) => void;
  onOpenLightbox: (payload: LightboxPayload) => void;
  onGoCultureMap: () => void;
}

const OverviewResourceView: React.FC<OverviewResourceViewProps> = ({
  onSelectVillage,
  onCopyPhone,
  onOpenLightbox,
  onGoCultureMap,
}) => {
  const [filterCategory, setFilterCategory] = useState<ResourceFilterCategory>('all');
  const [query, setQuery] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const totals = useMemo(() => getResourceOverviewTotals(), []);
  const filteredVillages = useMemo(
    () => filterResourceVillages(filterCategory, query),
    [filterCategory, query],
  );
  const filteredIds = useMemo(
    () => new Set(filteredVillages.map((v) => v.id)),
    [filteredVillages],
  );

  const hasFilter = filterCategory !== 'all' || query.trim().length > 0;

  return (
    <div className="jmap-overview" data-testid="jmap-view-overview">
      <section className="jmap-stat-strip" aria-label="九华片区资源概览">
        <div className="jmap-stat-tile">
          <span>覆盖片区</span>
          <strong>{totals.villages} 个行政村</strong>
          <small>灵鹫康养组团片区</small>
        </div>
        <div className="jmap-stat-tile">
          <span>民宿接待</span>
          <strong>{totals.homestays} 家 · {totals.homestayBeds} 床位</strong>
          <small>支持直接联系与复制电话</small>
        </div>
        <div className="jmap-stat-tile">
          <span>农家乐餐饮</span>
          <strong>{totals.restaurants} 家</strong>
          <small>地道乡野餐食与聚会</small>
        </div>
        <div className="jmap-stat-tile">
          <span>闲置农房 / 用地</span>
          <strong>{totals.idleHouses} 栋 · {totals.landMu} 亩</strong>
          <small>约 {totals.idleHouseSqm.toLocaleString()} m² 可盘活空间</small>
        </div>
        <div className="jmap-stat-tile">
          <span>在地工匠</span>
          <strong>{totals.craftsmen} 位手艺人</strong>
          <small>木工 · 泥瓦匠 · 竹编</small>
        </div>
      </section>

      <section className="jmap-card jmap-global-map-card">
        <div className="jmap-section-head">
          <div>
            <p className="jmap-eyebrow">全域空间资源地图 · CLICK TO EXPLORE</p>
            <h2>点开一个村，看空间资源，也听山乡故事</h2>
          </div>
          <div className="jmap-section-head__right">
            <span className="jmap-hint-pill">点击地图橙红热区或下方目录均可打开双面档案</span>
            <button
              type="button"
              className="jmap-btn jmap-btn--ghost"
              onClick={onGoCultureMap}
            >
              切换至九峰十六村文化地图 →
            </button>
          </div>
        </div>

        <div className="jmap-global-map-stage">
          <div className="jmap-global-map-frame">
            <img
              src={GLOBAL_MAP_IMAGE}
              alt="漫游九华 灵鹫康养组团片区全域地图"
              className="jmap-global-map-img"
            />
            {VILLAGE_RESOURCES.map((v) => {
              const matched = filteredIds.has(v.id);
              const storyCount = getLinkedArchivesForResourceVillage(v).length;
              return (
                <button
                  key={v.id}
                  type="button"
                  data-testid={`jmap-hotspot-${v.id}`}
                  aria-label={`打开${v.name}双面档案`}
                  className={`jmap-hotspot${hoveredId === v.id ? ' is-hovered' : ''}${
                    hasFilter && !matched ? ' is-dimmed' : ''
                  }`}
                  style={{ left: `${v.hotspot.left}%`, top: `${v.hotspot.top}%` }}
                  onMouseEnter={() => setHoveredId(v.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onSelectVillage(v, 'resource')}
                >
                  <span className="jmap-hotspot__ring" aria-hidden="true" />
                  <span className="jmap-hotspot__dot" aria-hidden="true" />
                  <span className="jmap-hotspot__tooltip">
                    <strong>{v.name}</strong>
                    <small>
                      {v.homestays ? `${v.homestays.totalCount}民宿 ` : ''}
                      {v.idleHouses ? `${v.idleHouses.count}农房 ` : ''}
                      {storyCount > 0 ? `· ${storyCount}篇故事` : ''}
                    </small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="jmap-card jmap-directory-card" aria-label="跨村资源检索目录">
        <div className="jmap-directory-toolbar">
          <div>
            <p className="jmap-eyebrow">跨村资源目录 · DIRECTORY</p>
            <h2>按需求快速查找九华在地资源</h2>
          </div>
          <div className="jmap-search-box">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索村名、民宿、农家乐、特色资源或工匠（如：竹编、谷口、青创）"
              aria-label="搜索九华各村资源"
              data-testid="jmap-resource-search"
            />
            {hasFilter && (
              <button
                type="button"
                className="jmap-link-btn"
                data-testid="jmap-resource-reset"
                onClick={() => {
                  setFilterCategory('all');
                  setQuery('');
                }}
              >
                清除筛选
              </button>
            )}
          </div>
        </div>

        <div className="jmap-filter-pills" role="group" aria-label="按资源类型筛选">
          {RESOURCE_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              data-testid={`jmap-filter-${opt.key}`}
              aria-pressed={filterCategory === opt.key}
              className={`jmap-pill-btn${filterCategory === opt.key ? ' is-active' : ''}`}
              onClick={() => setFilterCategory(opt.key)}
            >
              {opt.label}
            </button>
          ))}
          <span className="jmap-result-count" data-testid="jmap-resource-count">
            匹配 {filteredVillages.length} / {VILLAGE_RESOURCES.length} 个村
          </span>
        </div>

        {filteredVillages.length === 0 ? (
          <div className="jmap-empty-box">
            <h3>没有找到完全匹配的村庄或资源</h3>
            <p>可以试着换一个关键词，或清空筛选条件浏览全部 10 个村庄。</p>
            <button
              type="button"
              className="jmap-btn jmap-btn--primary"
              onClick={() => {
                setFilterCategory('all');
                setQuery('');
              }}
            >
              查看全部 10 个村
            </button>
          </div>
        ) : (
          <div className="jmap-village-grid" data-testid="jmap-village-grid">
            {filteredVillages.map((v) => {
              const storyCount = getLinkedArchivesForResourceVillage(v).length;
              const previewContacts = [
                ...(v.homestays?.items || []).slice(0, 2).map((h) => ({
                  kind: '民宿',
                  name: h.name,
                  contact: h.contact,
                  phone: h.phone,
                })),
                ...(v.restaurants?.items || [])
                  .filter((r) => r.phone)
                  .slice(0, 1)
                  .map((r) => ({
                    kind: '农家乐',
                    name: r.name,
                    contact: r.contact,
                    phone: r.phone,
                  })),
              ].slice(0, 2);

              return (
                <article
                  key={v.id}
                  className="jmap-village-card"
                  data-testid={`jmap-village-card-${v.id}`}
                >
                  <div className="jmap-village-card__top">
                    <div>
                      <div className="jmap-village-card__title-row">
                        <h3>{v.name}</h3>
                        <span className="jmap-distance-tag">
                          {v.distanceKm === 0 ? '乡政府所在地' : `距乡政府 ${v.distanceKm} km`}
                        </span>
                      </div>
                      <p className="jmap-village-card__meta">
                        {v.locationNote} · 常住 {v.residentPopulation} 人
                      </p>
                    </div>
                    <button
                      type="button"
                      className="jmap-thumb-btn"
                      title={`查看${v.name}高清航拍资源原图`}
                      onClick={() =>
                        onOpenLightbox({
                          title: `${v.name} · 航拍与在地资源原图`,
                          subtitle: `${v.locationNote} · 灵鹫康养组团片区`,
                          src: v.posterSrc,
                          alt: `${v.name}航拍资源图鉴`,
                        })
                      }
                    >
                      <img src={v.posterSrc} alt={`${v.name}缩略图`} loading="lazy" />
                      <span>原图</span>
                    </button>
                  </div>

                  <div className="jmap-village-card__stats">
                    {v.homestays && (
                      <span className="jmap-stat-chip jmap-stat-chip--homestay">
                        民宿 {v.homestays.totalCount} 家 ({v.homestays.totalBeds}床)
                      </span>
                    )}
                    {v.restaurants && (
                      <span className="jmap-stat-chip jmap-stat-chip--food">
                        农家乐 {v.restaurants.totalCount} 家
                      </span>
                    )}
                    {v.idleHouses && (
                      <span className="jmap-stat-chip jmap-stat-chip--house">
                        闲置农房 {v.idleHouses.count} 栋 ({v.idleHouses.totalAreaSqm}m²)
                      </span>
                    )}
                    {v.land && (
                      <span className="jmap-stat-chip jmap-stat-chip--land">
                        可用地 {v.land.totalMu} 亩
                      </span>
                    )}
                    <span className="jmap-stat-chip jmap-stat-chip--craft">
                      工匠 {v.labor.craftsmanCount} 人（
                      {v.labor.skills.map((s) => `${s.skill}${s.count}`).join('·')}）
                    </span>
                  </div>

                  {v.highlights.length > 0 && (
                    <div className="jmap-tag-row">
                      {v.highlights.map((h) => (
                        <span key={h} className="jmap-tag">
                          {h}
                        </span>
                      ))}
                    </div>
                  )}

                  {previewContacts.length > 0 && (
                    <div className="jmap-quick-contacts">
                      {previewContacts.map((c) => (
                        <div key={`${c.kind}-${c.name}`} className="jmap-quick-contact-row">
                          <span>
                            <em>{c.kind}</em> {c.name}
                            {c.contact ? ` · ${c.contact}` : ''}
                            {c.phone ? ` ${c.phone}` : ''}
                          </span>
                          {c.phone && (
                            <button
                              type="button"
                              className="jmap-copy-mini"
                              onClick={() => onCopyPhone(c.phone!, `${c.name}`)}
                            >
                              复制
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="jmap-village-card__actions">
                    <button
                      type="button"
                      className="jmap-btn jmap-btn--primary jmap-btn--sm"
                      data-testid={`jmap-open-village-${v.id}`}
                      onClick={() => onSelectVillage(v, 'resource')}
                    >
                      查看完整资源档案 →
                    </button>
                    <button
                      type="button"
                      className="jmap-btn jmap-btn--sm"
                      onClick={() => onSelectVillage(v, 'culture')}
                    >
                      {storyCount > 0 ? `山乡故事 (${storyCount})` : '山乡故事 (待补充)'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default OverviewResourceView;
