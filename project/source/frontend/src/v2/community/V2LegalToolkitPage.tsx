import React, { useMemo, useState } from 'react';
import {
  LEGAL_GUIDE_DOWNLOAD,
  LEGAL_SCENES,
  LegalSceneId,
} from './legalToolkitContent';
import { StickerBadge } from './StickerDecor';
import './brain-shell.css';

function isArticleHeading(line: string): boolean {
  return /^(第[一二三四五六七八九十百千零〇两\d]+条|附件|签署|一[、.]|二[、.]|三[、.]|四[、.]|五[、.]|六[、.]|七[、.]|八[、.]|九[、.]|十[、.])/.test(line)
    || line === '签署页'
    || line === '签署栏'
    || line === '签署确认'
    || /^附件/.test(line);
}

function isPartyHeading(line: string): boolean {
  return /^(甲方|乙方)/.test(line) && line.length < 40;
}

const V2LegalToolkitPage: React.FC = () => {
  const [activeId, setActiveId] = useState<LegalSceneId>('remix');
  const scene = useMemo(
    () => LEGAL_SCENES.find((s) => s.id === activeId) ?? LEGAL_SCENES[0],
    [activeId],
  );

  return (
    <div className="brain-page" data-testid="legal-toolkit-page">
      <div className="brain-container" style={{ maxWidth: 980 }}>
        <div className="brain-page-head">
          <div>
            <div className="brain-eyebrow">LEGAL TOOLKIT · 社区法律支持</div>
            <h1>社区法律工具包</h1>
            <p>
              按乡村共创四类常见场景整理协议模板与说明。可先浏览场景与全文，再下载 Word
              到本地填写签署，为社区成员提供清晰可查的法律支持。
            </p>
            <div style={{ marginTop: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a
                className="brain-btn brain-btn--sm"
                href={LEGAL_GUIDE_DOWNLOAD.url}
                download={LEGAL_GUIDE_DOWNLOAD.fileName}
                data-testid="legal-download-guide"
                style={{
                  textDecoration: 'none',
                  background: '#f3f7f2',
                  borderColor: '#b7cbbd',
                  color: '#174936',
                  fontWeight: 600,
                }}
              >
                下载《场景介绍》.docx
              </a>
            </div>
          </div>
          <div className="sym-head-cluster">
            <StickerBadge name="localism" width={96} rotate={-4} title="在地协作有章可循" />
          </div>
        </div>

        <div
          role="tablist"
          aria-label="法律场景"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 18,
          }}
        >
          {LEGAL_SCENES.map((item) => {
            const active = item.id === scene.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`legal-scene-tab-${item.id}`}
                onClick={() => setActiveId(item.id)}
                className="brain-btn brain-btn--sm"
                style={{
                  background: active ? '#1c4939' : '#ffffff',
                  color: active ? '#f7f4ea' : '#1c4939',
                  borderColor: active ? '#1c4939' : '#c9d8cc',
                  fontWeight: 650,
                }}
              >
                {item.sceneLabel} · {item.sceneTitle}
              </button>
            );
          })}
        </div>

        <section
          data-testid={`legal-scene-panel-${scene.id}`}
          style={{
            border: '1px solid #d4dfd5',
            borderRadius: 16,
            background: '#fdfcf8',
            padding: '20px 22px',
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', color: '#4c705d' }}>
                {scene.sceneLabel}
              </div>
              <h2 style={{ margin: '4px 0 0', fontSize: 22, color: '#16382b' }}>
                {scene.sceneTitle}
              </h2>
              <div style={{ marginTop: 6, fontSize: 14, color: '#3f5a4c' }}>
                对应协议：《{scene.agreementTitle}》
              </div>
            </div>
            <a
              className="brain-btn brain-btn--primary brain-btn--sm"
              href={scene.downloadUrl}
              download={scene.downloadFileName}
              data-testid={`legal-download-${scene.id}`}
              style={{ textDecoration: 'none' }}
            >
              下载协议 .docx
            </a>
          </div>

          <div
            style={{
              marginTop: 16,
              display: 'grid',
              gap: 12,
            }}
          >
            <OverviewBlock title="一、场景" lines={scene.overview.scenario} />
            <OverviewBlock title="二、目标" lines={scene.overview.goal} />
            <OverviewBlock title="三、合同内容简单介绍" lines={scene.overview.contractPoints} />
          </div>
        </section>

        <section
          data-testid={`legal-doc-body-${scene.id}`}
          aria-label={`${scene.agreementTitle}全文`}
          style={{
            border: '1px solid #d4dfd5',
            borderRadius: 16,
            background: '#ffffff',
            padding: '22px 24px 28px',
            marginBottom: 40,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', color: '#4c705d' }}>
                FULL TEXT · 协议全文
              </div>
              <h2 style={{ margin: '4px 0 0', fontSize: 20, color: '#16382b' }}>
                《{scene.agreementTitle}》
              </h2>
            </div>
            <a
              className="brain-btn brain-btn--sm"
              href={scene.downloadUrl}
              download={scene.downloadFileName}
              data-testid={`legal-download-body-${scene.id}`}
              style={{
                textDecoration: 'none',
                background: '#f3f7f2',
                borderColor: '#b7cbbd',
                color: '#174936',
                fontWeight: 600,
              }}
            >
              下载到本地
            </a>
          </div>

          <div
            style={{
              maxHeight: '70vh',
              overflowY: 'auto',
              paddingRight: 6,
              borderTop: '1px solid #e4ebe4',
              paddingTop: 14,
            }}
          >
            {scene.body.map((line, idx) => {
              if (idx === 0) {
                return (
                  <h3
                    key={`${scene.id}-l-${idx}`}
                    style={{
                      margin: '0 0 16px',
                      textAlign: 'center',
                      fontSize: 18,
                      color: '#143528',
                      fontWeight: 700,
                    }}
                  >
                    {line}
                  </h3>
                );
              }
              if (isArticleHeading(line) || isPartyHeading(line)) {
                return (
                  <h4
                    key={`${scene.id}-l-${idx}`}
                    style={{
                      margin: '18px 0 8px',
                      fontSize: 15,
                      color: '#1c4939',
                      fontWeight: 700,
                      lineHeight: 1.5,
                    }}
                  >
                    {line}
                  </h4>
                );
              }
              return (
                <p
                  key={`${scene.id}-l-${idx}`}
                  style={{
                    margin: '0 0 10px',
                    fontSize: 13.5,
                    lineHeight: 1.75,
                    color: '#243f33',
                    textAlign: 'justify',
                  }}
                >
                  {line}
                </p>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

const OverviewBlock: React.FC<{ title: string; lines: string[] }> = ({ title, lines }) => (
  <div
    style={{
      padding: '12px 14px',
      borderRadius: 12,
      background: '#edf5f0',
      border: '1px solid #c9decb',
    }}
  >
    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1c4939', marginBottom: 6 }}>{title}</div>
    {lines.map((line, i) => (
      <p
        key={`${title}-${i}`}
        style={{
          margin: i === lines.length - 1 ? 0 : '0 0 6px',
          fontSize: 13,
          lineHeight: 1.7,
          color: '#204235',
        }}
      >
        {line}
      </p>
    ))}
  </div>
);

export default V2LegalToolkitPage;
