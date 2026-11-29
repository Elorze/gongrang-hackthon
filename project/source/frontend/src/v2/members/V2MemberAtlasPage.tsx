import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CCTI_UPDATED_EVENT,
  CctiProfileRecord,
  fetchMyCcti,
} from '../ccti/cctiApi';
import { LINKAGE_LABELS, LinkageKey, STAGE_LABELS, StageKey } from '../ccti/cctiData';
import { energyLabel, getArchetypeById } from '../ccti/cctiEngine';
import { MyceliumOpeningOverlay } from './MyceliumOpeningOverlay';
import { QuartzAtlas3D } from './QuartzAtlas3D';
import '../community/brain-shell.css';
import '../ccti/ccti.css';

const INTRO_SEEN_KEY = 'gongrang_member_atlas_intro_seen_v1';

export const V2MemberAtlasPage: React.FC = () => {
  const [cctiRecord, setCctiRecord] = useState<CctiProfileRecord | null>(null);
  const [cctiLoading, setCctiLoading] = useState(true);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(INTRO_SEEN_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const loadMyCcti = useCallback(async () => {
    setCctiLoading(true);
    try {
      const data = await fetchMyCcti();
      setCctiRecord(data.record);
    } catch {
      setCctiRecord(null);
    } finally {
      setCctiLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMyCcti();
    const onUpdated = () => {
      void loadMyCcti();
    };
    window.addEventListener(CCTI_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(CCTI_UPDATED_EVENT, onUpdated);
  }, [loadMyCcti]);

  const handleFinishIntro = useCallback(() => {
    setShowIntro(false);
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleReplayIntro = useCallback(() => {
    setShowIntro(true);
  }, []);

  const archetype = cctiRecord
    ? getArchetypeById(cctiRecord.personality?.primaryId || cctiRecord.personality?.primaryCode)
    : undefined;
  const stageText =
    cctiRecord?.stage && cctiRecord.stage in STAGE_LABELS
      ? STAGE_LABELS[cctiRecord.stage as StageKey]
      : null;
  const linkageText =
    cctiRecord?.linkage && cctiRecord.linkage in LINKAGE_LABELS
      ? LINKAGE_LABELS[cctiRecord.linkage as LinkageKey]
      : null;
  const energyVal = typeof cctiRecord?.energy === 'number' ? cctiRecord.energy : null;

  return (
    <div className="brain-page" data-testid="member-atlas-page">
      <div className="brain-container" style={{ maxWidth: 1320 }}>
        <div className="member-atlas-page">
          {/* Top Non-Mandatory CCTI Banner */}
        <section className="member-ccti-banner" aria-label="CCTI 乡创人格测试入口">
          {cctiLoading ? (
            <div className="member-ccti-banner-left">
              <div className="member-ccti-icon-badge">CCTI</div>
              <div className="member-ccti-meta">
                <span className="member-ccti-kicker">SYMSOIL · 乡创人格与协作画像</span>
                <h2>正在读取你的 CCTI 档案…</h2>
                <p>你可以直接先在下方探索 3D 成员关系星图，测试完全自愿、不阻断浏览。</p>
              </div>
            </div>
          ) : cctiRecord && archetype ? (
            <>
              <div className="member-ccti-banner-left">
                <img
                  src={archetype.figUrl}
                  alt={archetype.name}
                  className="member-ccti-avatar"
                />
                <div className="member-ccti-meta">
                  <span className="member-ccti-kicker">已绑定至你的共壤账号 · CCTI 乡创人格</span>
                  <h2>
                    <span>{archetype.name}</span>
                    <span className="member-ccti-chip">{archetype.code}</span>
                    {energyVal !== null ? (
                      <span className="member-ccti-chip is-gold">
                        精神电量 {energyVal}%（{energyLabel(energyVal)}）
                      </span>
                    ) : null}
                  </h2>
                  <p>{archetype.tagline}</p>
                  <div className="member-ccti-chips">
                    {stageText ? <span className="member-ccti-chip">{stageText}</span> : null}
                    {linkageText ? <span className="member-ccti-chip">{linkageText}</span> : null}
                    {cctiRecord.profile.city ? (
                      <span className="member-ccti-chip">常驻：{cctiRecord.profile.city}</span>
                    ) : null}
                    {cctiRecord.profile.skills ? (
                      <span className="member-ccti-chip">技能：{cctiRecord.profile.skills}</span>
                    ) : null}
                  </div>
                </div>
              </div>
              <div className="member-ccti-actions">
                <Link to="/v2/members/ccti?tab=result" className="ccti-btn-primary">
                  查看我的完整报告
                </Link>
                <Link to="/v2/members/ccti?tab=test" className="ccti-btn-secondary">
                  重新测试
                </Link>
                <Link to="/v2/me" className="ccti-btn-ghost">
                  去「我的」查看绑定名片 →
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="member-ccti-banner-left">
                <div className="member-ccti-icon-badge">CCTI</div>
                <div className="member-ccti-meta">
                  <span className="member-ccti-kicker">可选探索 · 3 分钟发现你的乡创协作人格</span>
                  <h2>测一测你在乡创网络中的 27 类人格坐标</h2>
                  <p>
                    完成 30 道场景题后，将生成专属人格立绘、精神电量诊断、最佳互补队友与适配村格，并自动沉淀到你的「我的」账号档案中（非强制，随时可测）。
                  </p>
                </div>
              </div>
              <div className="member-ccti-actions">
                <Link to="/v2/members/ccti?tab=test" className="ccti-btn-primary">
                  开始 CCTI 乡创人格测试 →
                </Link>
                <Link to="/v2/members/ccti?tab=atlas" className="ccti-btn-secondary">
                  浏览 27 类人格图鉴
                </Link>
              </div>
            </>
          )}
        </section>

        {/* Below: 3D Member Relationship Star Atlas + Mycelium Opening Overlay */}
        <section className="member-atlas-viewport" aria-label="共壤 3D 成员关系星图">
          <QuartzAtlas3D active={!showIntro} onReplayIntro={handleReplayIntro} />
          <MyceliumOpeningOverlay visible={showIntro} onFinish={handleFinishIntro} />
        </section>
      </div>
    </div>
    </div>
  );
};

export default V2MemberAtlasPage;
