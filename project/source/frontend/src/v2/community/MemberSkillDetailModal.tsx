import React, { useState } from 'react';
import { energyLabel } from '../ccti/cctiEngine';
import { formatDateTime } from './bountyApi';
import {
  MemberSkillProfileItem,
  SKILL_AVAILABILITY_LABELS,
  SKILL_EXCHANGE_MODE_LABELS,
  SKILL_WORK_MODE_LABELS,
  copyTextToClipboard,
} from './memberSkillApi';
import ProofImage, { useResolvedProofUrl } from './ProofImage';

interface MemberSkillDetailModalProps {
  skill: MemberSkillProfileItem | null;
  isOwn: boolean;
  onClose: () => void;
  onEditOwn: () => void;
}

const ShowcaseThumbLink: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const resolved = useResolvedProofUrl(src);
  return (
    <a href={resolved} target="_blank" rel="noreferrer" className="brain-proof-thumb">
      <ProofImage src={src} alt={alt} />
    </a>
  );
};

const MemberSkillDetailModal: React.FC<MemberSkillDetailModalProps> = ({
  skill,
  isOwn,
  onClose,
  onEditOwn,
}) => {
  const [copied, setCopied] = useState(false);

  if (!skill) return null;

  const memberName = skill.user?.displayName || skill.user?.username || '社区成员';
  const avatarChar = memberName.slice(0, 1).toUpperCase();

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(skill.contactInfo);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className="brain-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`${memberName} 的技能档案`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="brain-modal brain-modal--wide" data-testid="member-skill-detail-modal">
        <div className="brain-drawer__head" style={{ marginBottom: 16 }}>
          <div className="brain-skill-author">
            <div className="brain-skill-avatar brain-skill-avatar--lg" aria-hidden="true">
              {avatarChar}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: 21 }}>{memberName}</h2>
                <span className={`brain-status-badge brain-skill-status--${skill.availabilityStatus}`}>
                  {SKILL_AVAILABILITY_LABELS[skill.availabilityStatus]}
                </span>
                {!skill.isPublished && (
                  <span className="brain-status-badge brain-status-badge--cancelled">已隐藏</span>
                )}
              </div>
              <div style={{ fontSize: 13.5, color: 'var(--brain-muted)', marginTop: 4 }}>
                {skill.headline}
              </div>
            </div>
          </div>
          <button type="button" className="brain-close-btn" onClick={onClose} aria-label="关闭详情">
            ×
          </button>
        </div>

        {skill.ccti && (
          <div className="brain-skill-ccti-strip" data-testid="skill-detail-ccti-badge">
            <span className="brain-skill-ccti-chip">
              CCTI · {skill.ccti.primaryName}
              {skill.ccti.primaryCode ? ` (${skill.ccti.primaryCode})` : ''}
            </span>
            {typeof skill.ccti.energy === 'number' && (
              <span className="brain-skill-ccti-energy">
                精神电量 {skill.ccti.energy}%（{energyLabel(skill.ccti.energy)}）
              </span>
            )}
          </div>
        )}

        <div className="brain-skill-contact-panel" data-testid="skill-detail-contact-panel">
          <div>
            <div className="brain-skill-contact-panel__label">直接联系方式</div>
            <div className="brain-skill-contact-panel__value" data-testid="skill-detail-contact-value">
              {skill.contactInfo}
            </div>
          </div>
          <button
            type="button"
            className="brain-btn brain-btn--primary brain-btn--sm"
            data-testid="skill-detail-copy-contact-btn"
            onClick={handleCopy}
          >
            {copied ? '已复制联系方式' : '复制联系方式'}
          </button>
        </div>

        <div className="brain-skill-meta-grid">
          <div className="brain-skill-meta-item">
            <span>协作方式</span>
            <strong>{SKILL_WORK_MODE_LABELS[skill.workMode]}</strong>
          </div>
          <div className="brain-skill-meta-item">
            <span>互助方式</span>
            <strong>
              {SKILL_EXCHANGE_MODE_LABELS[skill.exchangeMode]}
              {skill.riceReference ? ` · 约 ${skill.riceReference} 稻米` : ''}
            </strong>
          </div>
          <div className="brain-skill-meta-item">
            <span>常驻地点</span>
            <strong>{skill.location || '未填写'}</strong>
          </div>
          <div className="brain-skill-meta-item">
            <span>可协作时段</span>
            <strong>{skill.availabilityNote || '随时可沟通'}</strong>
          </div>
        </div>

        <div className="brain-skill-detail-block">
          <h4>擅长方向与可提供帮助</h4>
          <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.75, fontSize: 14 }}>
            {skill.bio}
          </p>
        </div>

        {skill.tags.length > 0 && (
          <div className="brain-skill-detail-block">
            <h4>技能标签</h4>
            <div className="brain-tags">
              {skill.tags.map((tag) => (
                <span key={tag} className="brain-tag">#{tag}</span>
              ))}
            </div>
          </div>
        )}

        {skill.portfolioUrl && (
          <div className="brain-skill-detail-block">
            <h4>作品集 / 主页</h4>
            <a
              href={skill.portfolioUrl}
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--brain-green)', wordBreak: 'break-all', fontSize: 13.5 }}
            >
              {skill.portfolioUrl}
            </a>
          </div>
        )}

        {skill.showcaseImages.length > 0 && (
          <div className="brain-skill-detail-block">
            <h4>作品展示</h4>
            <div className="brain-proof-grid">
              {skill.showcaseImages.map((img, idx) => (
                <ShowcaseThumbLink key={`${img}-${idx}`} src={img} alt={`作品展示 ${idx + 1}`} />
              ))}
            </div>
          </div>
        )}

        <div className="brain-skill-modal-footer">
          <span style={{ fontSize: 12, color: 'var(--brain-muted)' }}>
            最近更新：{formatDateTime(skill.updatedAt)}
          </span>
          <div style={{ display: 'flex', gap: 10 }}>
            {isOwn && (
              <button
                type="button"
                className="brain-btn brain-btn--sun"
                data-testid="skill-detail-edit-own-btn"
                onClick={() => {
                  onClose();
                  onEditOwn();
                }}
              >
                编辑我的技能卡
              </button>
            )}
            <button type="button" className="brain-btn" onClick={onClose}>
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberSkillDetailModal;
