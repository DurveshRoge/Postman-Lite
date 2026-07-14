import React from 'react';
import CollectionsPanel from './CollectionsPanel.jsx';
import EnvironmentPanel from './EnvironmentPanel.jsx';
import HistoryPanel from './HistoryPanel.jsx';

function Sidebar({
  collapsed,
  onToggle,
  collections,
  setCollections,
  environments,
  setEnvironments,
  activeEnvironmentId,
  setActiveEnvironmentId,
  history,
  setHistory,
  onLoadRequest,
}) {
  if (collapsed) {
    return (
      <div className="sidebar-shell sidebar-shell--collapsed">
        <button className="btn btn--secondary sidebar-collapse-btn" type="button" onClick={onToggle} aria-label="Open sidebar">
          ☰
        </button>
      </div>
    );
  }

  return (
    <div className="sidebar-shell">
      <div className="sidebar-shell__header">
        <button className="btn btn--secondary sidebar-collapse-btn" type="button" onClick={onToggle} aria-label="Close sidebar">
          ☰
        </button>
        <div className="sidebar-shell__title">Workspace</div>
      </div>
      <CollectionsPanel collections={collections} setCollections={setCollections} onLoadRequest={onLoadRequest} />
      <EnvironmentPanel
        environments={environments}
        setEnvironments={setEnvironments}
        activeEnvironmentId={activeEnvironmentId}
        setActiveEnvironmentId={setActiveEnvironmentId}
      />
      <HistoryPanel history={history} setHistory={setHistory} onLoadRequest={onLoadRequest} />
    </div>
  );
}

export default Sidebar;
