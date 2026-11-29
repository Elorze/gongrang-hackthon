import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AdminCctiStatsResponse,
  fetchAdminCctiStats,
} from '../../v2/ccti/cctiApi';
import { LINKAGE_LABELS, LinkageKey, STAGE_LABELS, StageKey } from '../../v2/ccti/cctiData';
import { extractApiError, formatDateTime } from '../../v2/community/bountyApi';

const labelStage = (v?: string | null): string =>
  v && v in STAGE_LABELS ? STAGE_LABELS[v as StageKey] : v || '—';

const labelLinkage = (v?: string | null): string =>
  v && v in LINKAGE_LABELS ? LINKAGE_LABELS[v as LinkageKey] : v || '—';

const CapabilityRadarSvg: React.FC<{
  dims: AdminCctiStatsResponse['stats']['capability'];
}> = ({ dims }) => {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 88;
  const count = Math.max(3, dims.length);

  const pointAt = (index: number, ratio: number): [number, number] => {
    const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  const rings = [0.25, 0.5, 0.75, 1];
  const dataPoints = dims.map((d, i) => pointAt(i, Math.max(0.08, Math.min(1, d.pct / 100))));
  const polyPoints = dataPoints.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${size} ${size}`} style={{ width: '100%', maxWidth: 260, height: 'auto', display: 'block', margin: '0 auto' }}>
      {rings.map((r) => {
        const pts = Array.from({ length: count }, (_, i) => pointAt(i, r))
          .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
          .join(' ');
        return (
          <polygon
            key={r}
            points={pts}
            fill="none"
            stroke="#d8e2dc"
            strokeWidth={1}
          />
        );
      })}
      {dims.map((d, i) => {
        const [x, y] = pointAt(i, 1);
        const [lx, ly] = pointAt(i, 1.24);
        return (
          <g key={d.key}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="#dbe5df" strokeWidth={1} />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="11"
              fontWeight="600"
              fill="#27473a"
            >
              {d.name}
            </text>
          </g>
        );
      })}
      <polygon
        points={polyPoints}
        fill="rgba(36, 88, 69, 0.24)"
        stroke="#245845"
        strokeWidth={2}
      />
      {dataPoints.map(([x, y], i) => (
        <circle key={dims[i].key} cx={x} cy={y} r={3.5} fill="#245845" />
      ))}
    </svg>
  );
};

const DailyTrendSvg: React.FC<{ days: Array<{ label: string; count: number }> }> = ({ days }) => {
  const w = 540;
  const h = 150;
  const padX = 28;
  const padY = 20;
  const maxVal = Math.max(1, ...days.map((d) => d.count));
  const stepX = days.length > 1 ? (w - padX * 2) / (days.length - 1) : 0;

  const coords = days.map((d, idx) => ({
    x: padX + idx * stepX,
    y: h - padY - (d.count / maxVal) * (h - padY * 2 - 14),
    label: d.label.slice(5),
    count: d.count,
  }));

  const path = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = coords.length
    ? `${path} L ${coords[coords.length - 1].x.toFixed(1)} ${(h - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(h - padY).toFixed(1)} Z`
    : '';

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 150, display: 'block' }}>
      <line x1={padX} y1={h - padY} x2={w - padX} y2={h - padY} stroke="#dce5df" strokeWidth={1} />
      {areaPath ? <path d={areaPath} fill="rgba(36, 88, 69, 0.12)" /> : null}
      {path ? <path d={path} fill="none" stroke="#245845" strokeWidth={2.2} /> : null}
      {coords.map((p, idx) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r={3.2} fill="#245845" />
          {p.count > 0 ? (
            <text x={p.x} y={p.y - 8} textAnchor="middle" fontSize="10" fill="#1e4637" fontWeight="700">
              {p.count}
            </text>
          ) : null}
          {idx % 2 === 0 || idx === coords.length - 1 ? (
            <text x={p.x} y={h - 5} textAnchor="middle" fontSize="9.5" fill="#687a71">
              {p.label}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  );
};

const HorizontalBarList: React.FC<{
  items: Array<{ label: string; count: number; pct?: number }>;
  emptyText?: string;
  color?: string;
}> = ({ items, emptyText = '暂无数据', color = '#245845' }) => {
  if (!items.length) {
    return <div style={{ fontSize: 13, color: '#6b7b70', padding: '12px 0' }}>{emptyText}</div>;
  }
  const max = Math.max(1, ...items.map((x) => x.count));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.map((item) => (
        <div key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#273e34' }}>
            <span>{item.label}</span>
            <strong>
              {item.count} 人{typeof item.pct === 'number' ? ` (${item.pct}%)` : ''}
            </strong>
          </div>
          <div style={{ height: 7, borderRadius: 999, background: '#edf2ee', overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.max(4, Math.round((item.count / max) * 100))}%`,
                height: '100%',
                borderRadius: 999,
                background: color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export const AdminCctiDashboard: React.FC = () => {
  const [data, setData] = useState<AdminCctiStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminCctiStats();
      setData(res);
    } catch (err) {
      setError(extractApiError(err, '加载 CCTI 青年人才统计失败'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredRecent = useMemo(() => {
    if (!data?.recent) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.recent;
    return data.recent.filter((row) => {
      const hay = [
        row.name,
        row.user?.displayName,
        row.user?.username,
        row.personality?.primaryName,
        row.personality?.primaryCode,
        row.city,
        row.occupation,
        row.skills,
        row.contact,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [data, search]);

  const handleExportCsv = () => {
    if (!data?.recent?.length) return;
    const headers = ['共壤账号', '称呼', '人格名称', '人格代码', '精神电量', '阶段', '联结', '地区', '年龄', '职业', '可投入节奏', '技能', '联系方式', '更新时间'];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = data.recent.map((r) => [
      r.user ? `${r.user.displayName} (@${r.user.username})` : r.userId,
      r.name || '',
      r.personality?.primaryName || '',
      r.personality?.primaryCode || '',
      r.energy ?? '',
      r.stage || '',
      r.linkage || '',
      r.city || '',
      r.age || '',
      r.occupation || '',
      r.availability || '',
      r.skills || '',
      r.contact || '',
      r.updatedAt,
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((line) => line.map(esc).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `共壤CCTI青年人才看板_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading && !data) {
    return <div className="portal-card">正在加载 CCTI 青年人才看板数据…</div>;
  }

  if (error) {
    return (
      <div className="portal-card">
        <div className="brain-alert brain-alert--error">{error}</div>
        <button type="button" className="brain-btn brain-btn--primary" onClick={() => void load()}>
          重试加载
        </button>
      </div>
    );
  }

  const stats = data?.stats;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }} data-testid="admin-ccti-dashboard">
      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <p style={{ margin: 0, fontSize: 13.5, color: '#4c6057' }}>
          所有已绑定账号的 CCTI 乡创人格测评与青年技能画像实时汇总（已去重按账号统计）。
        </p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="brain-btn brain-btn--sm" onClick={() => void load()}>
            刷新数据
          </button>
          <button
            type="button"
            className="brain-btn brain-btn--sm brain-btn--primary"
            disabled={!data?.recent?.length}
            onClick={handleExportCsv}
          >
            导出人才名单 CSV
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 12,
        }}
      >
        <div className="portal-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: '#5c7066' }}>已完成测试账号</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#163026', marginTop: 4 }}>
            {stats?.validUsers ?? 0}
          </div>
          <div style={{ fontSize: 11.5, color: '#6b7e75' }}>累计提交 {stats?.totalTests ?? 0} 次</div>
        </div>
        <div className="portal-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: '#5c7066' }}>填写技能标签</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#163026', marginTop: 4 }}>
            {stats?.hasSkills ?? 0}
          </div>
          <div style={{ fontSize: 11.5, color: '#6b7e75' }}>已填称呼 {stats?.hasName ?? 0} 人</div>
        </div>
        <div className="portal-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: '#5c7066' }}>留有联系方式</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#163026', marginTop: 4 }}>
            {stats?.hasContact ?? 0}
          </div>
          <div style={{ fontSize: 11.5, color: '#6b7e75' }}>可用于项目组队联系</div>
        </div>
        <div className="portal-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: '#5c7066' }}>覆盖地区数</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#163026', marginTop: 4 }}>
            {stats?.byRegion?.length ?? 0}
          </div>
          <div style={{ fontSize: 11.5, color: '#6b7e75' }}>
            Top: {stats?.byRegion?.[0]?.label || '—'}
          </div>
        </div>
        <div className="portal-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: '#5c7066' }}>平均精神电量</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#245845', marginTop: 4 }}>
            {stats?.energyAvg ?? 0}%
          </div>
          <div style={{ fontSize: 11.5, color: '#6b7e75' }}>青年状态晴雨表</div>
        </div>
      </div>

      {/* Row 2: 27-Type Distribution & 5 Capability Dimensions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
        <section className="portal-card">
          <div className="portal-card__head">
            <h2>27 类乡创人格分布</h2>
          </div>
          <HorizontalBarList
            items={stats?.byPersonality || []}
            emptyText="暂无人完成 CCTI 测评，完成首份测评后这里将自动呈现 27 类分布。"
          />
        </section>

        <section className="portal-card">
          <div className="portal-card__head">
            <h2>五大能力维度画像</h2>
          </div>
          {stats?.capability?.length ? (
            <>
              <CapabilityRadarSvg dims={stats.capability} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                {stats.capability.map((d) => (
                  <div
                    key={d.key}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 10,
                      background: '#f7f9f7',
                      fontSize: 12.5,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#163026' }}>
                      <strong>{d.name}</strong>
                      <span>
                        {d.count} 人（{d.pct}%）
                      </span>
                    </div>
                    <div style={{ fontSize: 11.5, color: '#5e7068', marginTop: 2 }}>{d.desc}</div>
                    {d.skills.length ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                        {d.skills.slice(0, 8).map((s) => (
                          <span
                            key={s.label}
                            style={{
                              fontSize: 11,
                              padding: '1px 7px',
                              borderRadius: 999,
                              background: '#e5f0ea',
                              color: '#1e4b3a',
                            }}
                          >
                            {s.label} ({s.count})
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ fontSize: 13, color: '#6b7b70' }}>暂无技能数据</div>
          )}
        </section>
      </div>

      {/* Row 3: 14-day Trend + Stage/Linkage/Energy */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        <section className="portal-card">
          <div className="portal-card__head">
            <h2>近 14 天测评提交趋势</h2>
          </div>
          {stats?.byDay?.length ? <DailyTrendSvg days={stats.byDay} /> : null}
        </section>

        <section className="portal-card">
          <div className="portal-card__head">
            <h2>成长阶段与城乡联结方式</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <h4 style={{ margin: '0 0 8px', fontSize: 13, color: '#395547' }}>成长阶段</h4>
              <HorizontalBarList
                items={(stats?.byStage || []).map((x) => ({ ...x, label: labelStage(x.label) }))}
                color="#4d7c58"
              />
            </div>
            <div>
              <h4 style={{ margin: '0 0 8px', fontSize: 13, color: '#395547' }}>联结方式</h4>
              <HorizontalBarList
                items={(stats?.byLinkage || []).map((x) => ({ ...x, label: labelLinkage(x.label) }))}
                color="#c48a32"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Row 4: Region / Age / Occupation / Energy */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
        <section className="portal-card">
          <div className="portal-card__head"><h2>地区分布 Top 12</h2></div>
          <HorizontalBarList items={stats?.byRegion || []} />
        </section>
        <section className="portal-card">
          <div className="portal-card__head"><h2>年龄分布</h2></div>
          <HorizontalBarList items={stats?.byAge || []} color="#4a6fa5" />
        </section>
        <section className="portal-card">
          <div className="portal-card__head"><h2>职业背景 Top 12</h2></div>
          <HorizontalBarList items={stats?.byOccupation || []} color="#7a5496" />
        </section>
        <section className="portal-card">
          <div className="portal-card__head"><h2>精神电量区间</h2></div>
          <HorizontalBarList items={stats?.byEnergy || []} color="#c48a32" />
        </section>
      </div>

      {/* Row 5: Hot Skills */}
      {stats?.skills?.length ? (
        <section className="portal-card">
          <div className="portal-card__head">
            <h2>热门青年技能词条（Top 24）</h2>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {stats.skills.map((s) => (
              <span
                key={s.label}
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: '#edf5f0',
                  border: '1px solid rgba(36, 88, 69, 0.16)',
                  color: '#1b4737',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {s.label} · {s.count}
              </span>
            ))}
          </div>
        </section>
      ) : null}

      {/* Row 6: Recent Youth Roster */}
      <section className="portal-card">
        <div className="portal-card__head" style={{ flexWrap: 'wrap', gap: 10 }}>
          <h2>已绑定账号的青年人才档案（最新 {filteredRecent.length} 条）</h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="按账号、人格、地区、职业、技能筛选…"
            style={{
              padding: '7px 12px',
              borderRadius: 8,
              border: '1px solid rgba(36, 88, 69, 0.22)',
              fontSize: 13,
              minWidth: 240,
            }}
          />
        </div>

        {filteredRecent.length === 0 ? (
          <div className="brain-empty">暂无符合条件的 CCTI 青年人才档案。</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="brain-table">
              <thead>
                <tr>
                  <th>共壤账号 / 称呼</th>
                  <th>乡创人格</th>
                  <th>电量 / 阶段</th>
                  <th>地区 / 职业 / 年龄</th>
                  <th>擅长技能</th>
                  <th>联系方式</th>
                  <th>更新时间</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecent.map((row) => (
                  <tr key={row.userId}>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {row.name || row.user?.displayName || '未填称呼'}
                      </div>
                      <small style={{ color: '#64756d' }}>
                        {row.user ? `@${row.user.username}` : row.userId}
                      </small>
                    </td>
                    <td>
                      <strong>{row.personality?.primaryName || '—'}</strong>{' '}
                      <small style={{ color: '#586d64' }}>
                        {row.personality?.primaryCode ? `(${row.personality.primaryCode})` : ''}
                      </small>
                    </td>
                    <td>
                      {row.energy !== null ? `${row.energy}%` : '—'}
                      <br />
                      <small style={{ color: '#64756d' }}>{labelStage(row.stage)}</small>
                    </td>
                    <td>
                      {[row.city, row.occupation, row.age].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td style={{ maxWidth: 220 }}>{row.skills || '—'}</td>
                    <td>{row.contact || '—'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(row.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
