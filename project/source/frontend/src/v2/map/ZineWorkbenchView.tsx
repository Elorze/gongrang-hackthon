import React, { useRef } from 'react';
import {
  CULTURE_DATA,
  ZINE_FIELD_LABELS,
  ZINE_METHOD_LABELS,
  ZineCard,
  ZineEditorState,
  ZineFieldData,
  exportZineChecklist,
  exportZineMarkdown,
  getStoryItem,
  isArchiveItem,
  mergeZineCards,
  sanitizeZine,
  triggerTextDownload,
} from './jiuhuaModel';

interface ZineWorkbenchViewProps {
  editor: ZineEditorState;
  canStore: boolean;
  onUpdateEditor: (next: ZineEditorState) => void;
  onRemoveCard: (id: string) => void;
  onReorderCard: (id: string, delta: number) => void;
  onOpenArchive: (archiveId: string) => void;
  onOpenPeak: (peakId: string) => void;
  onGoExplore: () => void;
  onToast: (msg: string) => void;
}

const ZineWorkbenchView: React.FC<ZineWorkbenchViewProps> = ({
  editor,
  canStore,
  onUpdateEditor,
  onRemoveCard,
  onReorderCard,
  onOpenArchive,
  onOpenPeak,
  onGoExplore,
  onToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cards = editor.cards;

  const updateCard = (id: string, updater: (c: ZineCard) => ZineCard) => {
    onUpdateEditor({
      cards: cards.map((c) => (c.id === id ? updater(c) : c)),
    });
  };

  const handleBackup = () => {
    triggerTextDownload(
      JSON.stringify({ format: 'jiuhua-atlas', version: CULTURE_DATA.version, ...editor }, null, 2),
      '九华文化探索地图_编辑备份.json',
      'application/json',
    );
    onToast('已导出编辑备份 JSON');
  };

  const handleExportChecklist = () => {
    triggerTextDownload(
      exportZineChecklist(editor),
      '九华文化探索地图_灵感清单.md',
      'text/markdown;charset=utf-8',
    );
    onToast('已导出灵感清单 Markdown');
  };

  const handleExportMarkdown = () => {
    triggerTextDownload(
      exportZineMarkdown(editor),
      '九华文化探索地图_ZINE编辑素材.md',
      'text/markdown;charset=utf-8',
    );
    onToast('已导出完整小册子 Markdown');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('备份文件超过 5MB');
      }
      const raw = JSON.parse(await file.text()) as { format?: string; cards?: unknown[] };
      if (raw.format !== 'jiuhua-atlas' || !Array.isArray(raw.cards)) {
        throw new Error('不是九华地图编辑备份文件');
      }
      const incoming = sanitizeZine(raw);
      if (!incoming.cards.length) {
        throw new Error('备份中没有有效素材卡');
      }
      const before = cards.length;
      const merged = mergeZineCards(editor, incoming);
      onUpdateEditor(merged);
      onToast(`已合并备份，新增 ${merged.cards.length - before} 张素材卡；已有文字与记录保留。`);
    } catch (err) {
      onToast(`导入失败：${(err as Error).message}`);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="jmap-zine-view" data-testid="jmap-view-zine">
      <div className="jmap-subview-head">
        <div>
          <p className="jmap-eyebrow">MY LITTLE ZINE · 制作小册子</p>
          <h2>把喜欢的故事，带回纸页。</h2>
          <p>收藏喜欢的故事，调整顺序，写下自己的正文与田野笔记，再导出成一本小册子的素材。</p>
        </div>
      </div>

      <div className="jmap-zine-toolbar">
        <div>
          <strong data-testid="jmap-zine-count">{cards.length} 张素材卡</strong>
          <span className="jmap-muted">
            {canStore ? '自动保存在当前浏览器本地' : '当前浏览器无法本地存储，请及时备份'}
          </span>
        </div>
        <div className="jmap-zine-toolbar__actions">
          <button
            type="button"
            className="jmap-btn jmap-btn--sm"
            disabled={!cards.length}
            onClick={handleBackup}
          >
            备份 JSON
          </button>
          <button
            type="button"
            className="jmap-btn jmap-btn--sm"
            onClick={() => fileInputRef.current?.click()}
          >
            导入备份
          </button>
          <button
            type="button"
            className="jmap-btn jmap-btn--sm"
            disabled={!cards.length}
            data-testid="jmap-export-checklist"
            onClick={handleExportChecklist}
          >
            导出灵感清单
          </button>
          <button
            type="button"
            className="jmap-btn jmap-btn--primary jmap-btn--sm"
            disabled={!cards.length}
            data-testid="jmap-export-md"
            onClick={handleExportMarkdown}
          >
            导出 Markdown ↗
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={handleRestoreFile}
          />
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="jmap-empty-box" data-testid="jmap-zine-empty">
          <h3>第一张素材，从一个地方开始。</h3>
          <p>在任意山峰、村庄或山乡故事中点击“收藏到小册子”，或一次收藏整组故事串游。</p>
          <button type="button" className="jmap-btn jmap-btn--primary" onClick={onGoExplore}>
            去文化故事地图收集故事 ↗
          </button>
        </div>
      ) : (
        <>
          <section className="jmap-card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginTop: 0 }}>我的故事收藏速览</h3>
            <div className="jmap-saved-grid">
              {cards.map((c) => {
                const p = getStoryItem(c.id);
                if (!p) return null;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className="jmap-saved-chip"
                    onClick={() => (isArchiveItem(p) ? onOpenArchive(p.id) : onOpenPeak(p.id))}
                  >
                    <span>{p.name}</span>
                    <strong>{p.visitor.hook}</strong>
                    <small>再读一次 ↗</small>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="jmap-zine-cards" data-testid="jmap-zine-cards">
            {cards.map((c, idx) => {
              const p = getStoryItem(c.id);
              if (!p) return null;
              return (
                <article key={c.id} className="jmap-zine-card" data-testid={`jmap-zine-card-${c.id}`}>
                  <div className="jmap-zine-card__head">
                    <div>
                      <span className="jmap-mono">
                        EDITORIAL {String(idx + 1).padStart(2, '0')} / {cards.length}
                      </span>
                      <h3>{p.name}</h3>
                      <p className="jmap-muted">{p.visitor.hook}</p>
                    </div>
                    <div className="jmap-zine-card__controls">
                      <select
                        aria-label={`${p.name}编辑状态`}
                        value={c.stage}
                        onChange={(e) =>
                          updateCard(c.id, (old) => ({
                            ...old,
                            stage: e.target.value as ZineCard['stage'],
                          }))
                        }
                      >
                        <option value="collected">已收集</option>
                        <option value="draft">编辑中</option>
                        <option value="review">已整理</option>
                      </select>
                      <button
                        type="button"
                        className="jmap-btn jmap-btn--sm"
                        data-testid={`jmap-zine-up-${c.id}`}
                        disabled={idx === 0}
                        aria-label={`上移${p.name}`}
                        onClick={() => onReorderCard(c.id, -1)}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="jmap-btn jmap-btn--sm"
                        data-testid={`jmap-zine-down-${c.id}`}
                        disabled={idx === cards.length - 1}
                        aria-label={`下移${p.name}`}
                        onClick={() => onReorderCard(c.id, 1)}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="jmap-btn jmap-btn--sm jmap-btn--danger"
                        data-testid={`jmap-zine-remove-${c.id}`}
                        onClick={() => onRemoveCard(c.id)}
                      >
                        移出
                      </button>
                    </div>
                  </div>

                  <details className="jmap-extra-box" open>
                    <summary>为小册子写几句（正文草稿、笔记与田野记录）</summary>
                    <div className="jmap-zine-card__editor">
                      <label>
                        <span>我的正文草稿</span>
                        <textarea
                          data-testid={`jmap-zine-draft-${c.id}`}
                          value={c.draft}
                          placeholder="从具体的人、物或一次经历写起，写下你想留下的画面和感受。"
                          onChange={(e) =>
                            updateCard(c.id, (old) => ({ ...old, draft: e.target.value }))
                          }
                        />
                      </label>
                      <label>
                        <span>我的笔记（自动保存在本地）</span>
                        <textarea
                          data-testid={`jmap-zine-notes-${c.id}`}
                          value={c.notes}
                          placeholder="记下一个画面、一句喜欢的话，或下次想去看的地方。"
                          onChange={(e) =>
                            updateCard(c.id, (old) => ({ ...old, notes: e.target.value }))
                          }
                        />
                      </label>
                      <div className="jmap-zine-fields">
                        {(Object.entries(ZINE_FIELD_LABELS) as [keyof ZineFieldData, string][]).map(
                          ([fieldKey, fieldLabel]) =>
                            fieldKey === 'method' ? (
                              <label key={fieldKey}>
                                <span>{fieldLabel}</span>
                                <select
                                  value={c.field.method}
                                  onChange={(e) =>
                                    updateCard(c.id, (old) => ({
                                      ...old,
                                      field: { ...old.field, method: e.target.value },
                                    }))
                                  }
                                >
                                  <option value="">未选择</option>
                                  {Object.entries(ZINE_METHOD_LABELS).map(([k, v]) => (
                                    <option key={k} value={k}>
                                      {v}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            ) : (
                              <label key={fieldKey}>
                                <span>{fieldLabel}</span>
                                <input
                                  type={fieldKey === 'date' ? 'date' : 'text'}
                                  value={c.field[fieldKey]}
                                  onChange={(e) =>
                                    updateCard(c.id, (old) => ({
                                      ...old,
                                      field: { ...old.field, [fieldKey]: e.target.value },
                                    }))
                                  }
                                />
                              </label>
                            ),
                        )}
                      </div>
                    </div>
                  </details>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default ZineWorkbenchView;
