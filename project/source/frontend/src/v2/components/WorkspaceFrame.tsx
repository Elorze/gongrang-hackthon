import React from 'react';

export const WorkspaceFrame: React.FC<{children: React.ReactNode; showInspector?: boolean}> = ({children, showInspector}) => (
  <div className={`v2-shell${showInspector ? '' : ' v2-shell--no-inspector'}`}>{children}</div>
);

