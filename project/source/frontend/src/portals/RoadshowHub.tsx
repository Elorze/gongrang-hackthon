import React from 'react';
import { Link } from 'react-router-dom';
import SymsoilLogo from '../v2/components/SymsoilLogo';
import '../v2/community/brain-shell.css';
import './portal-shell.css';

const LINKS = [
  {
    to: '/',
    title: '用户端 · 共壤社区',
    desc: '游客只读浏览首页、地图、议事、任务与需求池。',
    testId: 'roadshow-link-community',
  },
  {
    to: '/admin/login',
    title: '平台 Admin · 运营后台',
    desc: '审核企业入驻、需求包与稻米发放。点「路演一键进入」。',
    testId: 'roadshow-link-admin',
  },
  {
    to: '/enterprise/login',
    title: '企业 Admin · 企业工作台',
    desc: '一亩耘心等已认证企业：发布需求、托管赏金与验收。点「路演一键进入」。',
    testId: 'roadshow-link-enterprise',
  },
] as const;

const RoadshowHub: React.FC = () => (
  <div className="portal-auth-page" data-testid="roadshow-hub-page">
    <div className="portal-auth-card portal-auth-card--wide">
      <div style={{ marginBottom: 14 }}>
        <SymsoilLogo variant="lockup" tone="green" height={34} />
      </div>
      <div className="brain-eyebrow">SYMSOIL · HACKATHON ROADSHOW</div>
      <h1>路演入口</h1>
      <p className="portal-subtitle">
        同一套 Vercel 前端，三个入口分别对应社区用户端、平台运营后台与企业工作台。本机后端开着即可演示。
      </p>
      <div style={{ display: 'grid', gap: 12, marginTop: 8 }}>
        {LINKS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            data-testid={item.testId}
            className="brain-btn brain-btn--primary"
            style={{
              display: 'block',
              textAlign: 'left',
              textDecoration: 'none',
              padding: '14px 16px',
              lineHeight: 1.45,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 15 }}>{item.title}</div>
            <div style={{ opacity: 0.88, fontSize: 12.5, marginTop: 4, fontWeight: 500 }}>{item.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  </div>
);

export default RoadshowHub;
