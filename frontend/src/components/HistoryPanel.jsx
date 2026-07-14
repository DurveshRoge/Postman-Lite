import React, { useEffect } from 'react';
import { loadHistory, saveHistory } from '../storage.js';

function HistoryPanel({ history, setHistory, onLoadRequest }) {
  useEffect(() => {
    const storedHistory = loadHistory();
    if (storedHistory.length) {
      setHistory(storedHistory);
    }
  }, [setHistory]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  return (
    <div className="sidebar-section">
      <div className="sidebar-section__header">
        <div>
          <p className="sidebar-label">History</p>
          <h3>Recent Requests</h3>
        </div>
      </div>

      <div className="sidebar-tree">
        {history.length ? (
          history.map((item) => (
            <div className="tree-card__request tree-card__request--history" key={item.id}>
              <button className="tree-card__request-title" type="button" onClick={() => onLoadRequest(item.request)}>
                <span className={`method-tag method-tag--${item.request.method.toLowerCase()}`}>{item.request.method}</span>
                <span>{item.label}</span>
              </button>
            </div>
          ))
        ) : (
          <div className="sidebar-empty">Sent requests will appear here.</div>
        )}
      </div>
    </div>
  );
}

export default HistoryPanel;
