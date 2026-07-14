import React from 'react';
import { useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import RequestBuilder from './components/RequestBuilder.jsx';
import ResponseViewer from './components/ResponseViewer.jsx';
import { sendRequest } from './api.js';
import {
  loadCollections,
  loadEnvironments,
  loadHistory,
  loadTheme,
  saveHistory,
  saveTheme,
} from './storage.js';

function createEmptyRequestState() {
  return {
    method: 'GET',
    url: 'https://jsonplaceholder.typicode.com/users',
    params: [{ key: '', value: '' }],
    headers: [{ key: '', value: '' }],
    bodyType: 'json',
    jsonBody: '{\n  "name": "Postman Lite"\n}',
    rawBody: '',
    formDataBody: [{ key: '', value: '' }],
    urlEncodedBody: [{ key: '', value: '' }],
    auth: {
      type: 'none',
      bearerToken: '',
      username: '',
      password: '',
      apiKeyName: '',
      apiKeyValue: '',
      apiKeyLocation: 'header',
    },
  };
}

function App() {
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [requestState, setRequestState] = useState(createEmptyRequestState());
  const [collections, setCollections] = useState(() => loadCollections());
  const [environments, setEnvironments] = useState(() => loadEnvironments());
  const [history, setHistory] = useState(() => loadHistory());
  const [theme, setTheme] = useState(() => loadTheme());
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleSetActiveEnvironmentId = useMemo(
    () => (nextEnvironmentId) => {
      setEnvironments((currentEnvironments) =>
        currentEnvironments.map((environment) => ({
          ...environment,
          active: environment.id === nextEnvironmentId,
        })),
      );
    },
    [setEnvironments],
  );

  const activeEnvironment = useMemo(
    () => environments.find((environment) => environment.active) ?? null,
    [environments],
  );

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const handleLoadRequest = (loadedRequest) => {
    setRequestState((currentState) => ({
      ...currentState,
      ...loadedRequest,
      auth: loadedRequest.auth ?? currentState.auth,
    }));
  };

  const handleSaveRequest = (collectionName, requestName, requestConfig) => {
    const nextRequest = {
      id: `${Date.now()}`,
      name: requestName,
      ...requestConfig,
    };

    setCollections((currentCollections) => {
      const existingCollection = currentCollections.find((collection) => collection.name === collectionName);

      if (existingCollection) {
        return currentCollections.map((collection) =>
          collection.id === existingCollection.id
            ? { ...collection, requests: [...collection.requests, nextRequest] }
            : collection,
        );
      }

      return [...currentCollections, { id: `${Date.now()}`, name: collectionName, requests: [nextRequest] }];
    });
  };

  const handleSend = async (requestConfig) => {
    setLoading(true);
    setError('');

    try {
      const nextResponse = await sendRequest(requestConfig, activeEnvironment);
      setResponse(nextResponse);
      const nextHistory = [
        {
          id: `${Date.now()}`,
          label: `${requestConfig.method} ${requestConfig.url}`,
          request: requestConfig,
        },
        ...history,
      ].slice(0, 20);

      setHistory(nextHistory);
      saveHistory(nextHistory);
    } catch (requestError) {
      setResponse(null);
      setError(requestError.message || 'Something went wrong while sending the request.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className={`app-shell app-shell--${theme} ${sidebarOpen ? '' : 'app-shell--sidebar-collapsed'}`}>
      <header className="top-bar">
        <div>
          <p className="eyebrow">Hackathon Project</p>
          <h1>Postman Lite</h1>
        </div>
        <div className="top-bar__actions">
          <button
            className="btn btn--secondary top-bar__icon-btn"
            type="button"
            onClick={() => setSidebarOpen((current) => !current)}
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            title={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          >
            ☰
          </button>
          <div className="top-bar__meta">React + Express proxy</div>
          <button className="btn btn--secondary" type="button" onClick={handleToggleTheme}>
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>
        </div>
      </header>

      <aside className="sidebar-panel">
        <Sidebar
          collapsed={!sidebarOpen}
          onToggle={() => setSidebarOpen((current) => !current)}
          collections={collections}
          setCollections={setCollections}
          environments={environments}
          setEnvironments={setEnvironments}
          activeEnvironmentId={activeEnvironment?.id ?? ''}
          setActiveEnvironmentId={handleSetActiveEnvironmentId}
          history={history}
          setHistory={setHistory}
          onLoadRequest={handleLoadRequest}
        />
      </aside>

      <main className="workspace">
        <section className="panel panel--request">
          <RequestBuilder
            requestState={requestState}
            setRequestState={setRequestState}
            onSend={handleSend}
            onSaveRequest={handleSaveRequest}
            activeEnvironment={activeEnvironment}
          />
        </section>

        <section className="panel panel--response">
          <ResponseViewer response={response} loading={loading} error={error} />
        </section>
      </main>
    </div>
  );
}

export default App;
