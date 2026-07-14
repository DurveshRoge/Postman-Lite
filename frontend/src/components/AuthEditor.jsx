import React from 'react';
function AuthEditor({ auth, onChange }) {
  const updateField = (field, value) => {
    onChange({
      ...auth,
      [field]: value,
    });
  };

  return (
    <div className="auth-editor">
      <label className="field">
        <span>Auth Type</span>
        <select value={auth.type} onChange={(event) => updateField('type', event.target.value)}>
          <option value="none">No Auth</option>
          <option value="bearer">Bearer Token</option>
          <option value="basic">Basic Auth</option>
          <option value="apiKey">API Key</option>
        </select>
      </label>

      {auth.type === 'bearer' && (
        <label className="field">
          <span>Bearer Token</span>
          <input
            type="text"
            value={auth.bearerToken}
            onChange={(event) => updateField('bearerToken', event.target.value)}
            placeholder="Enter token"
          />
        </label>
      )}

      {auth.type === 'basic' && (
        <div className="auth-editor__grid">
          <label className="field">
            <span>Username</span>
            <input
              type="text"
              value={auth.username}
              onChange={(event) => updateField('username', event.target.value)}
              placeholder="Username"
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={auth.password}
              onChange={(event) => updateField('password', event.target.value)}
              placeholder="Password"
            />
          </label>
        </div>
      )}

      {auth.type === 'apiKey' && (
        <div className="auth-editor__stack">
          <label className="field">
            <span>Key Name</span>
            <input
              type="text"
              value={auth.apiKeyName}
              onChange={(event) => updateField('apiKeyName', event.target.value)}
              placeholder="X-API-Key"
            />
          </label>
          <label className="field">
            <span>Value</span>
            <input
              type="text"
              value={auth.apiKeyValue}
              onChange={(event) => updateField('apiKeyValue', event.target.value)}
              placeholder="Key value"
            />
          </label>
          <label className="field">
            <span>Placement</span>
            <select
              value={auth.apiKeyLocation}
              onChange={(event) => updateField('apiKeyLocation', event.target.value)}
            >
              <option value="header">Add to Header</option>
              <option value="query">Add to Query Params</option>
            </select>
          </label>
        </div>
      )}
    </div>
  );
}

export default AuthEditor;
