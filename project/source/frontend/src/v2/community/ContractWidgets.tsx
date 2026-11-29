import React, { useRef, useState } from 'react';
import { extractApiError, formatDateTime } from './bountyApi';
import {
  CONTRACT_TEMPLATE_FILENAMES,
  ContractAttachment,
  ContractSlot,
  ContractTemplateKey,
  EnterpriseDemandItem,
  downloadContractTemplate,
  downloadDemandContract,
  uploadContractFile,
} from './enterpriseApi';

export const CONTRACT_ACCEPT_ATTR = '.docx,.doc,.pdf,.jpg,.jpeg,.png,.webp';

export function formatFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/* ==================== Contract Status Badge ==================== */

export const ContractStatusBadge: React.FC<{
  demand: Pick<EnterpriseDemandItem, 'status' | 'hasEnterpriseContract' | 'hasClaimerContracts'>;
  compact?: boolean;
}> = ({ demand, compact }) => {
  let label = '待上传企业合同';
  let bg = '#fdf6e7';
  let color = '#8a5a12';
  let border = '#ead4a2';

  if (demand.hasClaimerContracts || (['claimed', 'submitted', 'completed'].includes(demand.status) && demand.hasClaimerContracts)) {
    label = '双协议已归档';
    bg = '#e7f3ec';
    color = '#174936';
    border = '#b8d7c5';
  } else if (demand.hasEnterpriseContract) {
    label = '已附企业合同';
    bg = '#eef5f0';
    color = '#1c4939';
    border = '#c6dccd';
  }

  return (
    <span
      data-testid="contract-status-badge"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: compact ? '2px 8px' : '3px 10px',
        borderRadius: 999,
        fontSize: compact ? 11.5 : 12,
        fontWeight: 600,
        background: bg,
        color,
        border: `1px solid ${border}`,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
};

/* ==================== Collapsible Key Points Accordion ==================== */

const KEY_POINTS_COPY: Record<'cooperation' | 'agency', { title: string; summary: string; points: string[] }> = {
  cooperation: {
    title: '《项目合作服务协议（含项目确认单）》核心要点速览',
    summary: '由发包企业（甲方）与实际承接成员（乙方）直接签署，正文约定通用规则，附件《项目确认单》写明具体交付与验收。',
    points: [
      '签约主体与分工：企业与承接成员直接建立项目合作并直接结算项目款，平台及社群非本协议当事人。',
      '交付与变更：按《项目确认单》交付成果；临时新增需求需书面确认工期与费用，不得以未约定偏好拒收原范围成果。',
      '验收与催告：企业应在验收期内书面确认或一次性说明问题；催告后逾期未回复的，具备验收条件的成果视为通过。',
      '知识产权与既有工具：定制成果权利归属按确认单约定执行；成员既有的通用工具、代码和素材权利仍归原权利人。',
      '违约与中途结算：提前解除时按已完成工作量与分项价合理结算，无争议到期款项仍应按期支付。',
    ],
  },
  agency: {
    title: '《项目中介服务协议（含项目介绍确认单）》核心要点速览',
    summary: '由平台 / 强村公司（甲方，项目中介服务提供方）与承接成员（乙方）签署，明确项目介绍关系与固定中介服务费。',
    points: [
      '介绍与自主承接：平台如实介绍外部项目机会，成员自主决定是否承接并以自己名义直接与企业签约。',
      '服务费适用范围：按促成的首次特定项目收取，同一项目延续或追加工作不重复收费；绕开平台直接签约的仍应按约付费。',
      '固定金额与付款：中介服务费实行「一项目一固定金额」，按《项目介绍确认单》约定期限支付并依法开具凭证。',
      '资料核对与保密：双方对未公开项目信息、商业资料和个人信息负有保密义务，并妥善保存对接与签约记录。',
    ],
  },
};

export const ContractKeyPointsAccordion: React.FC<{
  kind: 'cooperation' | 'agency';
  defaultOpen?: boolean;
}> = ({ kind, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  const copy = KEY_POINTS_COPY[kind];

  return (
    <div
      style={{
        border: '1px solid #d5e0d7',
        borderRadius: 10,
        background: '#f8faf7',
        marginTop: 8,
        marginBottom: 8,
        overflow: 'hidden',
      }}
    >
      <button
        type="button"
        data-testid={`contract-keypoints-toggle-${kind}`}
        onClick={() => setOpen((v) => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: '8px 12px',
          background: 'transparent',
          border: 0,
          cursor: 'pointer',
          fontSize: 12.5,
          fontWeight: 600,
          color: '#1c4939',
          textAlign: 'left',
        }}
      >
        <span>{copy.title}</span>
        <span style={{ fontSize: 11.5, color: '#53685c', flexShrink: 0 }}>{open ? '收起' : '展开速览'}</span>
      </button>
      {open && (
        <div
          data-testid={`contract-keypoints-body-${kind}`}
          style={{
            padding: '0 12px 10px',
            fontSize: 12.5,
            lineHeight: 1.65,
            color: '#344c40',
            borderTop: '1px dashed #d5e0d7',
          }}
        >
          <p style={{ margin: '8px 0 6px', color: '#4d6458' }}>{copy.summary}</p>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {copy.points.map((item) => (
              <li key={item} style={{ marginBottom: 4 }}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

/* ==================== Single-File Contract Uploader ==================== */

export const ContractFileUploader: React.FC<{
  testIdPrefix: string;
  label: string;
  helperText?: string;
  value: ContractAttachment | null;
  onChange: (next: ContractAttachment | null) => void;
  onDownloadExisting?: () => Promise<void>;
  disabled?: boolean;
}> = ({ testIdPrefix, label, helperText, value, onChange, onDownloadExisting, disabled }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErr(null);
    setUploading(true);
    try {
      const uploaded = await uploadContractFile(file);
      onChange(uploaded);
    } catch (uploadErr) {
      setErr(extractApiError(uploadErr, '合同附件上传失败，请确认文件格式为 Word/PDF/图片'));
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async () => {
    if (!onDownloadExisting) return;
    setErr(null);
    setDownloading(true);
    try {
      await onDownloadExisting();
    } catch (dlErr) {
      setErr(extractApiError(dlErr, '合同下载失败'));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      data-testid={`contract-uploader-${testIdPrefix}`}
      style={{
        border: value ? '1px solid #a9cbb6' : '1px dashed #b9c8bc',
        borderRadius: 10,
        padding: '12px 14px',
        background: value ? '#f2f8f4' : '#fbfcf9',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#1b3d30' }}>{label}</div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            type="button"
            className="brain-btn brain-btn--sm"
            data-testid={`contract-upload-trigger-${testIdPrefix}`}
            disabled={disabled || uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? '上传中...' : value ? '重新上传' : '选择文件上传'}
          </button>
          {value && !disabled && (
            <button
              type="button"
              className="brain-btn brain-btn--danger brain-btn--sm"
              data-testid={`contract-remove-btn-${testIdPrefix}`}
              onClick={() => {
                setErr(null);
                onChange(null);
              }}
            >
              移除
            </button>
          )}
        </div>
      </div>

      {helperText && (
        <div style={{ fontSize: 12, color: '#5b6f63', marginTop: 4, lineHeight: 1.5 }}>
          {helperText}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={CONTRACT_ACCEPT_ATTR}
        data-testid={`contract-file-input-${testIdPrefix}`}
        style={{ display: 'none' }}
        disabled={disabled || uploading}
        onChange={handleFileChange}
      />

      {value ? (
        <div
          style={{
            marginTop: 10,
            padding: '8px 10px',
            borderRadius: 8,
            background: '#ffffff',
            border: '1px solid #d7e4da',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div
              data-testid={`contract-uploaded-name-${testIdPrefix}`}
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: '#173c2e',
                wordBreak: 'break-all',
              }}
            >
              {value.fileName}
            </div>
            <div style={{ fontSize: 11.5, color: '#5f7367', marginTop: 2 }}>
              {[formatFileSize(value.size), value.uploadedAt ? `上传于 ${formatDateTime(value.uploadedAt)}` : '']
                .filter(Boolean)
                .join(' · ')}
            </div>
          </div>
          {onDownloadExisting && (
            <button
              type="button"
              className="brain-btn brain-btn--sm"
              data-testid={`contract-download-btn-${testIdPrefix}`}
              disabled={downloading}
              onClick={handleDownload}
            >
              {downloading ? '下载中...' : '下载核对'}
            </button>
          )}
        </div>
      ) : (
        <div style={{ marginTop: 8, fontSize: 12, color: '#8a5a12' }}>
          尚未上传附件（单文件，支持 .docx / .doc / .pdf / .jpg / .png / .webp）
        </div>
      )}

      {err && (
        <div className="brain-alert brain-alert--error" style={{ marginTop: 8, marginBottom: 0 }}>
          {err}
        </div>
      )}
    </div>
  );
};

/* ==================== Read-Only Contract Download Row ==================== */

export const ContractDownloadRow: React.FC<{
  demandId: string;
  slot: ContractSlot;
  title: string;
  subtitle?: string;
  attachment: ContractAttachment;
  testId?: string;
}> = ({ demandId, slot, title, subtitle, attachment, testId }) => {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleDownload = async () => {
    setBusy(true);
    setErr(null);
    try {
      await downloadDemandContract(demandId, slot, attachment.fileName);
    } catch (dlErr) {
      setErr(extractApiError(dlErr, '合同附件下载失败'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        padding: '10px 12px',
        borderRadius: 10,
        border: '1px solid #d6e2d8',
        background: '#f8fbf9',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ minWidth: 0, flex: '1 1 200px' }}>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1c4939' }}>{title}</div>
          <div style={{ fontSize: 13, color: '#243c32', marginTop: 2, wordBreak: 'break-all' }}>
            {attachment.fileName}
          </div>
          <div style={{ fontSize: 11.5, color: '#5f7367', marginTop: 2 }}>
            {[subtitle, formatFileSize(attachment.size), formatDateTime(attachment.uploadedAt)]
              .filter(Boolean)
              .join(' · ')}
          </div>
        </div>
        <button
          type="button"
          className="brain-btn brain-btn--sm"
          data-testid={testId || `download-contract-${slot}`}
          disabled={busy}
          onClick={handleDownload}
        >
          {busy ? '下载中...' : '下载附件'}
        </button>
      </div>
      {err && (
        <div className="brain-alert brain-alert--error" style={{ marginTop: 8, marginBottom: 0 }}>
          {err}
        </div>
      )}
    </div>
  );
};

/* ==================== Contract & Guide Toolbox Modal + Button ==================== */

const TOOLBOX_ITEMS: Array<{
  key: ContractTemplateKey;
  title: string;
  tag: string;
  desc: string;
}> = [
  {
    key: 'guide',
    title: '场景介绍与签约机制说明',
    tag: '必读指南',
    desc: '详细说明乡村项目对接与承接机制、两份协议的适用范围及每条核心条款解决的问题。',
  },
  {
    key: 'cooperation',
    title: '项目合作服务协议（含项目确认单）',
    tag: '企业 ↔ 个人',
    desc: '发包企业与承接成员直接签署，明确工作范围、交付验收标准、项目款支付与知识产权归属。',
  },
  {
    key: 'agency',
    title: '项目中介服务协议（含项目介绍确认单）',
    tag: '平台 ↔ 个人',
    desc: '强村公司/共享平台与承接成员签署，明确项目介绍确认、固定中介服务费及保密义务。',
  },
];

export const ContractToolboxModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const [downloadingKey, setDownloadingKey] = useState<ContractTemplateKey | null>(null);
  const [err, setErr] = useState<string | null>(null);

  if (!open) return null;

  const handleDownload = async (key: ContractTemplateKey) => {
    setErr(null);
    setDownloadingKey(key);
    try {
      await downloadContractTemplate(key, CONTRACT_TEMPLATE_FILENAMES[key]);
    } catch (dlErr) {
      setErr(extractApiError(dlErr, '模板下载失败，请稍后重试'));
    } finally {
      setDownloadingKey(null);
    }
  };

  return (
    <div
      className="portal-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="协议指南与合同工具箱"
      data-testid="contract-toolbox-modal"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(17, 36, 28, 0.48)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 1200,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="portal-modal"
        style={{
          background: '#fdfcf8',
          borderRadius: 16,
          border: '1px solid #d4dfd5',
          maxWidth: 720,
          width: '100%',
          maxHeight: '88vh',
          overflowY: 'auto',
          padding: '22px 24px',
          boxShadow: '0 24px 60px rgba(17, 36, 28, 0.22)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.08em', color: '#4c705d' }}>
              CONTRACT TOOLBOX · 签约合规工具箱
            </div>
            <h2 style={{ margin: '4px 0 0', fontSize: 20, color: '#16382b' }}>
              企业项目合作协议指南与附件下载
            </h2>
          </div>
          <button
            type="button"
            className="brain-btn brain-btn--sm"
            data-testid="contract-toolbox-close-btn"
            onClick={onClose}
          >
            关闭
          </button>
        </div>

        <div
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            background: '#edf5f0',
            border: '1px solid #c9decb',
            fontSize: 13,
            lineHeight: 1.7,
            color: '#204235',
            marginBottom: 16,
          }}
        >
          <strong>项目对接与承接签约流程：</strong>
          <ol style={{ margin: '6px 0 0', paddingLeft: 18 }}>
            <li><strong>企业发包签章：</strong>企业下载《项目合作服务协议（含项目确认单）》填写项目条款并由甲方签章后随需求包上传，通过运营审核后上架。</li>
            <li><strong>个人双签接包：</strong>成员在需求详情页下载企业已签合作协议并完成乙方签字回传，同时下载并签署与平台的《项目中介服务协议》，两份附件上传齐全即完成接包。</li>
            <li><strong>履约交稿验收：</strong>提交交付成果与企业验收环节均可随时对照已归档合约，保障各方权益清晰可追溯。</li>
          </ol>
        </div>

        {err && <div className="brain-alert brain-alert--error" style={{ marginBottom: 12 }}>{err}</div>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {TOOLBOX_ITEMS.map((item) => (
            <div
              key={item.key}
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                border: '1px solid #d6e1d8',
                background: '#ffffff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#173c2e' }}>{item.title}</span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: '#eef4ef',
                      color: '#1c4939',
                      border: '1px solid #cadbcc',
                    }}
                  >
                    {item.tag}
                  </span>
                </div>
                <div style={{ fontSize: 12.5, color: '#4d6357', marginTop: 4, lineHeight: 1.55 }}>
                  {item.desc}
                </div>
                <div style={{ fontSize: 11.5, color: '#6b7e73', marginTop: 4 }}>
                  附件名：{CONTRACT_TEMPLATE_FILENAMES[item.key]}
                </div>
              </div>
              <button
                type="button"
                className="brain-btn brain-btn--primary brain-btn--sm"
                data-testid={`contract-template-download-${item.key}`}
                disabled={downloadingKey !== null}
                onClick={() => handleDownload(item.key)}
              >
                {downloadingKey === item.key ? '下载中...' : '下载 .docx'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ContractToolboxButton: React.FC<{
  label?: string;
  compact?: boolean;
}> = ({ label = '协议指南与合同工具箱', compact = false }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={`brain-btn${compact ? ' brain-btn--sm' : ''}`}
        data-testid="contract-toolbox-open-btn"
        onClick={() => setOpen(true)}
        style={{
          background: '#f3f7f2',
          borderColor: '#b7cbbd',
          color: '#174936',
          fontWeight: 600,
        }}
      >
        {label}
      </button>
      <ContractToolboxModal open={open} onClose={() => setOpen(false)} />
    </>
  );
};
