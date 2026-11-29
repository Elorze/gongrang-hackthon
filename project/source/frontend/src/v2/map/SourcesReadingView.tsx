import React, { useMemo, useState } from 'react';
import { CULTURE_DATA, filterSources, getSourceUses } from './jiuhuaModel';

interface SourcesReadingViewProps {
  highlightedSourceId?: string | null;
  onOpenArchive: (archiveId: string) => void;
  onOpenPeak: (peakId: string) => void;
}

const SOURCE_GROUPS = [
  { id: 'all', label: '全部' },
  { id: 'W', label: '网页文章' },
  { id: 'U', label: '资料摘录' },
  { id: 'R', label: '参考书文' },
  { id: 'F', label: '本次带来的书文' },
];

const SourcesReadingView: React.FC<SourcesReadingViewProps> = ({
  highlightedSourceId,
  onOpenArchive,
  onOpenPeak,
}) => {
  const [group, setGroup] = useState('all');
  const [query, setQuery] = useState('');

  const visible = useMemo(() => filterSources(group, query), [group, query]);

  return (
    <div className="jmap-sources-view" data-testid="jmap-view-sources">
      <div className="jmap-subview-head">
        <div>
          <p className="jmap-eyebrow">READ MORE · 延伸阅读</p>
          <h2>喜欢这个故事，再读一读。</h2>
          <p>古籍转录、地方文史、非遗档案、学术论文与田野资料出处收在这里，支持按故事反向查阅。</p>
        </div>
        <div className="jmap-subview-head__tools">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索文章标题、来源类型或年份"
            aria-label="搜索延伸阅读"
            data-testid="jmap-source-search"
          />
          <span className="jmap-mono" data-testid="jmap-source-count">
            {visible.length} / {CULTURE_DATA.sources.length} 条
          </span>
        </div>
      </div>

      <div className="jmap-filter-pills" role="group" aria-label="延伸阅读分类">
        {SOURCE_GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            data-testid={`jmap-source-group-${g.id}`}
            aria-pressed={group === g.id}
            className={`jmap-pill-btn${group === g.id ? ' is-active' : ''}`}
            onClick={() => setGroup(g.id)}
          >
            {g.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="jmap-empty-box">
          <h3>暂时没有匹配的文章</h3>
          <p>换个关键词，或查看全部文章。</p>
          <button
            type="button"
            className="jmap-btn jmap-btn--primary"
            onClick={() => {
              setGroup('all');
              setQuery('');
            }}
          >
            查看全部文章
          </button>
        </div>
      ) : (
        <div className="jmap-source-list" data-testid="jmap-source-list">
          {visible.map((r) => {
            const uses = getSourceUses(r.id);
            return (
              <article
                key={r.id}
                id={`jmap-source-${r.id}`}
                className={`jmap-source-row${highlightedSourceId === r.id ? ' is-highlighted' : ''}`}
              >
                <span className="jmap-source-id">{r.id}</span>
                <div className="jmap-source-row__main">
                  <h3>{r.title}</h3>
                  <div className="jmap-source-row__meta">
                    {r.type}
                    {r.date ? ` · ${r.date}` : ''}
                  </div>
                  <div className="jmap-source-uses">
                    {uses.length > 0 ? (
                      uses.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          data-testid={`jmap-source-use-${r.id}-${u.id}`}
                          className="jmap-source-chip"
                          onClick={() => (u.archive ? onOpenArchive(u.id) : onOpenPeak(u.id))}
                        >
                          <span className="jmap-mono">{u.id}</span> {u.name} ↗
                        </button>
                      ))
                    ) : (
                      <span className="jmap-muted">背景参考资料</span>
                    )}
                  </div>
                </div>
                <div className="jmap-source-row__action">
                  {r.url ? (
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="jmap-btn jmap-btn--sm"
                    >
                      阅读原文 ↗
                    </a>
                  ) : (
                    <span className="jmap-meta-pill">资料摘录</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SourcesReadingView;
