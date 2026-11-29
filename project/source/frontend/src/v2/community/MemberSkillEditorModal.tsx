import React, { useEffect, useState } from 'react';
import { CctiProfileRecord, fetchMyCcti } from '../ccti/cctiApi';
import { extractApiError, uploadProofImage } from './bountyApi';
import {
  MemberSkillProfileItem,
  SKILL_AVAILABILITY_LABELS,
  SKILL_EXCHANGE_MODE_LABELS,
  SKILL_WORK_MODE_LABELS,
  SkillAvailabilityStatus,
  SkillExchangeMode,
  SkillWorkMode,
  deleteMyMemberSkill,
  upsertMyMemberSkill,
} from './memberSkillApi';
import ProofImage from './ProofImage';

interface MemberSkillEditorModalProps {
  open: boolean;
  existing: MemberSkillProfileItem | null;
  onClose: () => void;
  onSaved: (profile: MemberSkillProfileItem) => void;
  onDeleted: () => void;
}

function inferWorkModeFromCcti(modeText?: string | null): SkillWorkMode {
  const raw = (modeText || '').trim();
  if (!raw) return 'hybrid';
  if (/远程|线上|云端/.test(raw) && !/线下|驻地|在地|均可/.test(raw)) return 'remote';
  if (/驻地|线下|在地|现场/.test(raw) && !/远程|线上|均可/.test(raw)) return 'onsite';
  return 'hybrid';
}

function extractCctiPrefill(ccti: CctiProfileRecord) {
  const p = ccti.profile;
  const skillTags = (p.skills || '')
    .split(/[,，、;\n/]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    tagsText: skillTags.join(' '),
    location: (p.city || '').trim(),
    availabilityNote: (p.availability || '').trim(),
    contactInfo: (p.contact || '').trim(),
    workMode: inferWorkModeFromCcti(p.mode),
    suggestedHeadline: skillTags.length > 0 ? skillTags.slice(0, 2).join(' · ') : '',
  };
}

const MemberSkillEditorModal: React.FC<MemberSkillEditorModalProps> = ({
  open,
  existing,
  onClose,
  onSaved,
  onDeleted,
}) => {
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [workMode, setWorkMode] = useState<SkillWorkMode>('hybrid');
  const [exchangeMode, setExchangeMode] = useState<SkillExchangeMode>('negotiable');
  const [riceReference, setRiceReference] = useState('');
  const [location, setLocation] = useState('');
  const [availabilityNote, setAvailabilityNote] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [showcaseImages, setShowcaseImages] = useState<string[]>([]);
  const [availabilityStatus, setAvailabilityStatus] = useState<SkillAvailabilityStatus>('available');
  const [isPublished, setIsPublished] = useState(true);

  const [cctiRecord, setCctiRecord] = useState<CctiProfileRecord | null>(null);
  const [cctiPrefilledBanner, setCctiPrefilledBanner] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setConfirmDelete(false);
    setCctiPrefilledBanner(false);

    if (existing) {
      setHeadline(existing.headline);
      setBio(existing.bio);
      setTagsText(existing.tags.join(' '));
      setContactInfo(existing.contactInfo);
      setWorkMode(existing.workMode);
      setExchangeMode(existing.exchangeMode);
      setRiceReference(existing.riceReference ? String(existing.riceReference) : '');
      setLocation(existing.location || '');
      setAvailabilityNote(existing.availabilityNote || '');
      setPortfolioUrl(existing.portfolioUrl || '');
      setShowcaseImages(existing.showcaseImages || []);
      setAvailabilityStatus(existing.availabilityStatus);
      setIsPublished(existing.isPublished);
    } else {
      setHeadline('');
      setBio('');
      setTagsText('');
      setContactInfo('');
      setWorkMode('hybrid');
      setExchangeMode('negotiable');
      setRiceReference('');
      setLocation('');
      setAvailabilityNote('');
      setPortfolioUrl('');
      setShowcaseImages([]);
      setAvailabilityStatus('available');
      setIsPublished(true);
    }

    let cancelled = false;
    void fetchMyCcti()
      .then((res) => {
        if (cancelled) return;
        const rec = res.record || null;
        setCctiRecord(rec);
        if (!existing && rec) {
          const pre = extractCctiPrefill(rec);
          let applied = false;
          if (pre.suggestedHeadline) {
            setHeadline(pre.suggestedHeadline);
            applied = true;
          }
          if (pre.tagsText) {
            setTagsText(pre.tagsText);
            applied = true;
          }
          if (pre.location) {
            setLocation(pre.location);
            applied = true;
          }
          if (pre.availabilityNote) {
            setAvailabilityNote(pre.availabilityNote);
            applied = true;
          }
          if (pre.contactInfo) {
            setContactInfo(pre.contactInfo);
            applied = true;
          }
          setWorkMode(pre.workMode);
          if (applied) {
            setCctiPrefilledBanner(true);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setCctiRecord(null);
      });

    return () => {
      cancelled = true;
    };
  }, [open, existing]);

  if (!open) return null;

  const handleApplyCctiPrefill = () => {
    if (!cctiRecord) return;
    const pre = extractCctiPrefill(cctiRecord);
    if (!headline.trim() && pre.suggestedHeadline) setHeadline(pre.suggestedHeadline);
    if (pre.tagsText) setTagsText(pre.tagsText);
    if (pre.location) setLocation(pre.location);
    if (pre.availabilityNote) setAvailabilityNote(pre.availabilityNote);
    if (pre.contactInfo) setContactInfo(pre.contactInfo);
    setWorkMode(pre.workMode);
    setCctiPrefilledBanner(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (showcaseImages.length >= 4) {
      setError('展示图片最多上传 4 张');
      return;
    }
    setUploadingImage(true);
    setError(null);
    try {
      const url = await uploadProofImage(file);
      setShowcaseImages((prev) => [...prev, url].slice(0, 4));
    } catch (err) {
      setError(extractApiError(err, '图片上传失败，请稍后重试'));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedTags = tagsText
      .split(/[,，、;\s]+/)
      .map((t) => t.replace(/^#+/, '').trim())
      .filter(Boolean);

    if (headline.trim().length < 2) {
      setError('请填写技能定位 / 头衔（至少 2 个字）');
      return;
    }
    if (bio.trim().length < 5) {
      setError('请填写擅长方向与可提供的互助说明（至少 5 个字）');
      return;
    }
    if (parsedTags.length === 0) {
      setError('请至少填写 1 个技能标签');
      return;
    }
    if (contactInfo.trim().length < 2) {
      setError('请填写联系方式，方便社区伙伴直接找到你');
      return;
    }

    let parsedRice: number | null = null;
    if (riceReference.trim()) {
      if (!/^[1-9]\d*$/.test(riceReference.trim())) {
        setError('稻米参考价需为正整数');
        return;
      }
      parsedRice = Number(riceReference.trim());
    }

    setBusy(true);
    try {
      const saved = await upsertMyMemberSkill({
        headline: headline.trim(),
        bio: bio.trim(),
        tags: parsedTags,
        contactInfo: contactInfo.trim(),
        workMode,
        exchangeMode,
        riceReference: parsedRice,
        location: location.trim() || null,
        availabilityNote: availabilityNote.trim() || null,
        portfolioUrl: portfolioUrl.trim() || null,
        showcaseImages,
        availabilityStatus,
        isPublished,
      });
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(extractApiError(err, '保存技能档案卡失败'));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    setError(null);
    try {
      await deleteMyMemberSkill();
      onDeleted();
      onClose();
    } catch (err) {
      setError(extractApiError(err, '删除技能档案卡失败'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="brain-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={existing ? '编辑我的技能档案卡' : '上传我的技能档案卡'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        className="brain-modal brain-modal--wide"
        data-testid="member-skill-editor-modal"
        onSubmit={handleSubmit}
      >
        <div className="brain-drawer__head" style={{ marginBottom: 14 }}>
          <div>
            <div className="brain-eyebrow">MEMBER SKILL CARD · 一人一张可随时更新</div>
            <h2 style={{ margin: '6px 0 0', fontSize: 22 }}>
              {existing ? '编辑我的技能档案卡' : '上传我的技能档案卡'}
            </h2>
          </div>
          <button type="button" className="brain-close-btn" onClick={onClose} aria-label="关闭弹窗">
            ×
          </button>
        </div>

        {cctiRecord && (
          <div className="brain-alert brain-alert--info" style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span>
                {cctiPrefilledBanner
                  ? `已根据你的 CCTI 档案（${cctiRecord.personality?.primaryName || '乡创人格'}）自动预填部分信息；在此修改仅更新技能档案卡，不会覆盖你的 CCTI 原档案。`
                  : `检测到你已绑定 CCTI 档案（${cctiRecord.personality?.primaryName || '乡创人格'}），卡片将自动展示你的人格徽章；修改技能卡不会覆盖 CCTI 档案。`}
              </span>
              <button
                type="button"
                className="brain-btn brain-btn--sm"
                data-testid="skill-prefill-ccti-btn"
                onClick={handleApplyCctiPrefill}
              >
                从 CCTI 档案预填
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="brain-alert brain-alert--error" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}

        <div className="brain-skill-form-section-title">核心信息（必填）</div>

        <div className="brain-form-field">
          <label htmlFor="skill-input-headline">技能定位 / 头衔 *</label>
          <input
            id="skill-input-headline"
            data-testid="skill-input-headline"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="例如：品牌视觉设计 & 乡创物料落地 / AI 工作流与小程序开发"
            maxLength={80}
            required
          />
        </div>

        <div className="brain-form-field">
          <label htmlFor="skill-input-bio">擅长方向与可提供的互助说明 *</label>
          <textarea
            id="skill-input-bio"
            data-testid="skill-input-bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="介绍一下你最擅长的事、过往案例或经历，以及社区伙伴遇到什么问题可以直接找你帮忙..."
            maxLength={1500}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="brain-form-field">
            <label htmlFor="skill-input-tags">技能标签（空格或逗号分隔）*</label>
            <input
              id="skill-input-tags"
              data-testid="skill-input-tags"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="视觉设计 包装 小红书 AI工具"
              required
            />
          </div>
          <div className="brain-form-field">
            <label htmlFor="skill-input-contact">联系方式（卡片上直接展示）*</label>
            <input
              id="skill-input-contact"
              data-testid="skill-input-contact"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="微信：xxx / 手机号 / 邮箱"
              maxLength={200}
              required
            />
          </div>
        </div>

        <div className="brain-skill-form-section-title" style={{ marginTop: 6 }}>
          协作偏好与加分项（选填）
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <div className="brain-form-field">
            <label htmlFor="skill-input-workmode">协作方式</label>
            <select
              id="skill-input-workmode"
              data-testid="skill-input-workmode"
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value as SkillWorkMode)}
            >
              {(Object.keys(SKILL_WORK_MODE_LABELS) as SkillWorkMode[]).map((key) => (
                <option key={key} value={key}>{SKILL_WORK_MODE_LABELS[key]}</option>
              ))}
            </select>
          </div>

          <div className="brain-form-field">
            <label htmlFor="skill-input-exchangemode">互助方式</label>
            <select
              id="skill-input-exchangemode"
              data-testid="skill-input-exchangemode"
              value={exchangeMode}
              onChange={(e) => setExchangeMode(e.target.value as SkillExchangeMode)}
            >
              {(Object.keys(SKILL_EXCHANGE_MODE_LABELS) as SkillExchangeMode[]).map((key) => (
                <option key={key} value={key}>{SKILL_EXCHANGE_MODE_LABELS[key]}</option>
              ))}
            </select>
          </div>

          <div className="brain-form-field">
            <label htmlFor="skill-input-rice">稻米参考价（选填）</label>
            <input
              id="skill-input-rice"
              data-testid="skill-input-rice"
              type="number"
              min={1}
              step={1}
              value={riceReference}
              onChange={(e) => setRiceReference(e.target.value)}
              placeholder="如：50（可留空）"
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="brain-form-field">
            <label htmlFor="skill-input-location">所在城市 / 村落</label>
            <input
              id="skill-input-location"
              data-testid="skill-input-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="例如：衢州 · 九华乡 / 杭州 / 大理"
              maxLength={80}
            />
          </div>
          <div className="brain-form-field">
            <label htmlFor="skill-input-availability-note">可协作时段备注</label>
            <input
              id="skill-input-availability-note"
              data-testid="skill-input-availability-note"
              value={availabilityNote}
              onChange={(e) => setAvailabilityNote(e.target.value)}
              placeholder="例如：工作日晚上 / 周末可线下碰面"
              maxLength={160}
            />
          </div>
        </div>

        <div className="brain-form-field">
          <label htmlFor="skill-input-portfolio">作品集 / 个人主页链接</label>
          <input
            id="skill-input-portfolio"
            data-testid="skill-input-portfolio"
            value={portfolioUrl}
            onChange={(e) => setPortfolioUrl(e.target.value)}
            placeholder="https://..."
            maxLength={400}
          />
        </div>

        <div className="brain-form-field">
          <label>展示图片（最多 4 张，选填）</label>
          <div className="brain-skill-upload-row">
            {showcaseImages.map((url, idx) => (
              <div key={`${url}-${idx}`} className="brain-skill-upload-thumb">
                <ProofImage src={url} alt={`作品展示 ${idx + 1}`} />
                <button
                  type="button"
                  className="brain-skill-upload-thumb__remove"
                  onClick={() => setShowcaseImages((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="移除图片"
                >
                  ×
                </button>
              </div>
            ))}
            {showcaseImages.length < 4 && (
              <label className="brain-skill-upload-add">
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  disabled={uploadingImage}
                  onChange={handleUploadImage}
                />
                {uploadingImage ? '上传中...' : '+ 添加图片'}
              </label>
            )}
          </div>
        </div>

        <div className="brain-skill-form-section-title" style={{ marginTop: 6 }}>
          档案状态管理
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="brain-form-field">
            <label htmlFor="skill-input-status">当前接洽状态</label>
            <select
              id="skill-input-status"
              data-testid="skill-input-status"
              value={availabilityStatus}
              onChange={(e) => setAvailabilityStatus(e.target.value as SkillAvailabilityStatus)}
            >
              {(Object.keys(SKILL_AVAILABILITY_LABELS) as SkillAvailabilityStatus[]).map((key) => (
                <option key={key} value={key}>{SKILL_AVAILABILITY_LABELS[key]}</option>
              ))}
            </select>
          </div>
          <div className="brain-form-field">
            <label htmlFor="skill-input-published">技能墙可见性</label>
            <select
              id="skill-input-published"
              data-testid="skill-input-published"
              value={isPublished ? 'published' : 'hidden'}
              onChange={(e) => setIsPublished(e.target.value === 'published')}
            >
              <option value="published">公开上架（展示在成员技能墙）</option>
              <option value="hidden">暂时隐藏（仅自己可见，保留档案）</option>
            </select>
          </div>
        </div>

        <div className="brain-skill-modal-footer">
          <div>
            {existing && (
              confirmDelete ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12.5, color: '#a3412b' }}>确定彻底删除档案卡？</span>
                  <button
                    type="button"
                    className="brain-btn brain-btn--sm brain-btn--danger"
                    data-testid="skill-confirm-delete-btn"
                    disabled={busy}
                    onClick={handleDelete}
                  >
                    确认删除
                  </button>
                  <button
                    type="button"
                    className="brain-btn brain-btn--sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    取消
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="brain-btn brain-btn--sm brain-btn--danger"
                  data-testid="skill-delete-btn"
                  disabled={busy}
                  onClick={() => setConfirmDelete(true)}
                >
                  删除技能档案卡
                </button>
              )
            )}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="brain-btn" onClick={onClose}>
              取消
            </button>
            <button
              type="submit"
              className="brain-btn brain-btn--primary"
              disabled={busy || uploadingImage}
              data-testid="skill-submit-btn"
            >
              {busy ? '保存中...' : existing ? '保存更新' : '发布技能档案卡'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default MemberSkillEditorModal;
