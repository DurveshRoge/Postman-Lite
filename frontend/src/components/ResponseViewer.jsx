import React, { useEffect, useState } from 'react';
function getStatusTone(status = 0) {
  if (status >= 200 && status < 300) {
    return 'success';
  }

  if (status >= 300 && status < 500) {
    return 'warning';
  }

  return 'error';
}

function formatResponseBody(data) {
  if (data === null || data === undefined) {
    return '';
  }

  if (typeof data === 'string') {
    try {
      return JSON.stringify(JSON.parse(data), null, 2);
    } catch {
      return data;
    }
  }

  return JSON.stringify(data, null, 2);
}

function ResponseViewer({ response, loading, error }) {
  const [activeTab, setActiveTab] = useState('body');

  useEffect(() => {
    if (response) {
      setActiveTab('body');
    }
  }, [response]);

  if (loading) {
    return (
      <div className="response-viewer response-viewer--empty">
        <div className="status-message">Sending request...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="response-viewer response-viewer--empty">
        <div className="status-message status-message--error">{error}</div>
      </div>
    );
  }

  if (!response) {
    return (
      <div className="response-viewer response-viewer--empty">
        <div className="placeholder-card__body">
          <h2>Response Viewer</h2>
          <p>Send a request to inspect the response status, headers, timing, and body.</p>
        </div>
      </div>
    );
  }

  const tone = getStatusTone(response.status);

  return (
    <div className="response-viewer">
      <div className="response-viewer__summary">
        <div className={`status-pill status-pill--${tone}`}>
          {response.status} {response.statusText}
        </div>
        <div className="response-meta">{response.timeMs} ms</div>
        <div className="response-meta">{(response.sizeBytes / 1024).toFixed(2)} KB</div>
      </div>

      <div className="response-tabs" role="tablist" aria-label="Response output tabs">
        <button
          type="button"
          className={activeTab === 'body' ? 'response-tab response-tab--active' : 'response-tab'}
          onClick={() => setActiveTab('body')}
        >
          Body
        </button>
        <button
          type="button"
          className={activeTab === 'headers' ? 'response-tab response-tab--active' : 'response-tab'}
          onClick={() => setActiveTab('headers')}
        >
          Headers
        </button>
      </div>

      {activeTab === 'body' ? (
        <div className="response-viewer__body">
          <div className="section-label">Body</div>
          <pre>{formatResponseBody(response.data)}</pre>
        </div>
      ) : (
        <div className="response-viewer__headers">
          <div className="response-viewer__table">
            {Object.entries(response.headers || {}).map(([key, value]) => (
              <div className="response-viewer__row" key={key}>
                <span>{key}</span>
                <span>{String(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ResponseViewer;
