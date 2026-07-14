import React, { useEffect, useMemo, useState } from 'react';
import KeyValueEditor from './KeyValueEditor.jsx';
import AuthEditor from './AuthEditor.jsx';
import { buildCurlCommand } from '../api.js';

const requestMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'QUERY'];
const requestTabs = ['Params', 'Headers', 'Body', 'Auth'];
const bodyTabs = ['json', 'raw', 'form-data', 'x-www-form-urlencoded'];

function RequestBuilder({ requestState, setRequestState, onSend = () => {}, onSaveRequest, activeEnvironment }) {
  const [activeTab, setActiveTab] = useState('Params');

  const updateField = (field, value) => {
    setRequestState((currentState) => ({
      ...currentState,
      [field]: value,
    }));
  };

  const bodyEditorRows = useMemo(() => {
    if (requestState.bodyType === 'form-data') {
      return requestState.formDataBody;
    }

    if (requestState.bodyType === 'x-www-form-urlencoded') {
      return requestState.urlEncodedBody;
    }

    return [];
  }, [requestState.bodyType, requestState.formDataBody, requestState.urlEncodedBody]);

  const updateBodyRows = (nextRows) => {
    if (requestState.bodyType === 'form-data') {
      updateField('formDataBody', nextRows);
    } else if (requestState.bodyType === 'x-www-form-urlencoded') {
      updateField('urlEncodedBody', nextRows);
    }
  };

  const formatJsonBody = () => {
    try {
      const parsed = JSON.parse(requestState.jsonBody || '{}');
      updateField('jsonBody', JSON.stringify(parsed, null, 2));
    } catch {
      updateField('jsonBody', requestState.jsonBody);
    }
  };

  const buildRequestConfig = () => {
    const cleanedParams = requestState.params.filter((row) => row.key || row.value);
    const cleanedHeaders = requestState.headers.filter((row) => row.key || row.value);

    let body = '';

    if (requestState.bodyType === 'json') {
      try {
        body = JSON.parse(requestState.jsonBody);
      } catch {
        body = requestState.jsonBody;
      }
    } else if (requestState.bodyType === 'raw') {
      body = requestState.rawBody;
    } else if (requestState.bodyType === 'form-data' || requestState.bodyType === 'x-www-form-urlencoded') {
      body = Object.fromEntries(
        bodyEditorRows.filter((row) => row.key).map((row) => [row.key, row.value]),
      );
    }

    return {
      method: requestState.method,
      url: requestState.url,
      params: cleanedParams,
      headers: cleanedHeaders,
      bodyType: requestState.bodyType,
      body,
      auth: requestState.auth,
    };
  };

  const handleSend = () => {
    onSend(buildRequestConfig());
  };

  const handleSaveRequest = () => {
    if (!onSaveRequest) {
      return;
    }

    const collectionName = window.prompt('Collection name to save into');
    if (!collectionName) {
      return;
    }

    const requestName = window.prompt('Request name');
    if (!requestName) {
      return;
    }

    onSaveRequest(collectionName, requestName, buildRequestConfig());
  };

  const handleCopyCurl = async () => {
    const curlCommand = buildCurlCommand(buildRequestConfig(), activeEnvironment);
    await navigator.clipboard.writeText(curlCommand);
  };

  useEffect(() => {
    const handleKeyboardShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        handleSend();
      }
    };

    window.addEventListener('keydown', handleKeyboardShortcut);
    return () => window.removeEventListener('keydown', handleKeyboardShortcut);
  });

  return (
    <div className="request-builder">
      <div className="request-builder__header">
        <div>
          <p className="section-label">Request Builder</p>
          <h2>Untitled Request</h2>
        </div>

        <div className="request-builder__actions">
          <button className="btn btn--secondary" type="button" onClick={handleCopyCurl}>
            Copy as cURL
          </button>
          <button className="btn btn--secondary" type="button" onClick={handleSaveRequest}>
            Save Request
          </button>
          <button className="btn btn--primary" type="button" onClick={handleSend}>
            Send
          </button>
        </div>
      </div>

      <div className="request-builder__bar">
        <label className="field field--method">
          <span>Method</span>
          <select value={requestState.method} onChange={(event) => updateField('method', event.target.value)}>
            {requestMethods.map((requestMethod) => (
              <option key={requestMethod} value={requestMethod}>
                {requestMethod}
              </option>
            ))}
          </select>
        </label>

        <label className="field field--url">
          <span>Request URL</span>
          <input
            type="text"
            value={requestState.url}
            onChange={(event) => updateField('url', event.target.value)}
            placeholder="Enter URL or paste text"
          />
        </label>
      </div>

      <div className="tabs">
        {requestTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={activeTab === tab ? 'tab tab--active' : 'tab'}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="request-builder__content">
        {activeTab === 'Params' && (
          <KeyValueEditor
            rows={requestState.params}
            onChange={(rows) => updateField('params', rows)}
            keyPlaceholder="Key"
            valuePlaceholder="Value"
          />
        )}

        {activeTab === 'Headers' && (
          <KeyValueEditor
            rows={requestState.headers}
            onChange={(rows) => updateField('headers', rows)}
            keyPlaceholder="Header"
            valuePlaceholder="Value"
          />
        )}

        {activeTab === 'Body' && (
          <div className="body-panel">
            <div className="tabs tabs--subtle">
              {bodyTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={requestState.bodyType === tab ? 'tab tab--active' : 'tab'}
                  onClick={() => updateField('bodyType', tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {requestState.bodyType === 'json' && (
              <div className="body-editor">
                <div className="body-editor__toolbar">
                  <button className="btn btn--secondary" type="button" onClick={formatJsonBody}>
                    Format JSON
                  </button>
                </div>
                <textarea
                  className="body-editor__textarea"
                  value={requestState.jsonBody}
                  onChange={(event) => updateField('jsonBody', event.target.value)}
                  placeholder='{"key": "value"}'
                />
              </div>
            )}

            {requestState.bodyType === 'raw' && (
              <div className="body-editor">
                <textarea
                  className="body-editor__textarea"
                  value={requestState.rawBody}
                  onChange={(event) => updateField('rawBody', event.target.value)}
                  placeholder="Enter raw request body"
                />
              </div>
            )}

            {(requestState.bodyType === 'form-data' || requestState.bodyType === 'x-www-form-urlencoded') && (
              <KeyValueEditor
                rows={bodyEditorRows}
                onChange={updateBodyRows}
                keyPlaceholder="Field"
                valuePlaceholder="Value"
              />
            )}
          </div>
        )}

        {activeTab === 'Auth' && <AuthEditor auth={requestState.auth} onChange={(nextAuth) => updateField('auth', nextAuth)} />}
      </div>
    </div>
  );
}

export default RequestBuilder;
