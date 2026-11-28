import React from 'react';
import { useTranslation } from 'react-i18next';

const PAUSE_KEY = 'gongrang.background.paused';
const readPaused = () => { try { return localStorage.getItem(PAUSE_KEY) === '1'; } catch { return false; } };

export const WorkspaceShell: React.FC<{ children: React.ReactNode; banner?: React.ReactNode }> = ({ children, banner }) => {
  const { i18n } = useTranslation();
  const zh = i18n.resolvedLanguage === 'zh-CN';
  const shell = React.useRef<HTMLDivElement>(null);
  const [paused, setPaused] = React.useState(readPaused);
  React.useEffect(() => {
    const sync = () => shell.current?.style.setProperty('--mycelium-play', paused || document.hidden ? 'paused' : 'running');
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [paused]);
  const toggle = () => {
    setPaused(value => {
      try { localStorage.setItem(PAUSE_KEY, value ? '0' : '1'); } catch { /* Private storage does not disable the control. */ }
      return !value;
    });
  };
  return (
    <div className="v2-authenticated-shell" ref={shell}>
      <div className="v2-workspace-top">
        {banner}
        <div className="v2-workspace-tools">
          <span>共壤 <span className="v2-workspace-tools__note">· {zh ? '交流空间' : 'Community workspace'}</span></span>
          <button type="button" className="v2-background-control" onClick={toggle}>
            {zh ? (paused ? '播放背景' : '暂停背景') : (paused ? 'Play background' : 'Pause background')}
          </button>
        </div>
      </div>
      <div className="v2-authenticated-shell__content">{children}</div>
    </div>
  );
};
