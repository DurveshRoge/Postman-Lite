import React, { useEffect, useMemo, useState } from 'react';
import { loadEnvironments, saveEnvironments } from '../storage.js';

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function EnvironmentPanel({ environments, setEnvironments, activeEnvironmentId, setActiveEnvironmentId }) {
  const [variableRows, setVariableRows] = useState([]);

  const activeEnvironment = useMemo(
    () => environments.find((environment) => environment.id === activeEnvironmentId) ?? null,
    [activeEnvironmentId, environments],
  );

  useEffect(() => {
    const storedEnvironments = loadEnvironments();
    if (storedEnvironments.length) {
      setEnvironments(storedEnvironments);
      setActiveEnvironmentId(storedEnvironments.find((environment) => environment.active)?.id ?? storedEnvironments[0].id);
    }
  }, [setActiveEnvironmentId, setEnvironments]);

  useEffect(() => {
    saveEnvironments(environments);
  }, [environments]);

  useEffect(() => {
    if (!activeEnvironment) {
      setVariableRows([]);
      return;
    }

    setVariableRows(Object.entries(activeEnvironment.variables ?? {}).map(([key, value]) => ({ key, value })));
  }, [activeEnvironmentId]);

  const markActiveEnvironment = (environmentId) => {
    setActiveEnvironmentId(environmentId);
    setEnvironments((currentEnvironments) =>
      currentEnvironments.map((environment) => ({
        ...environment,
        active: environment.id === environmentId,
      })),
    );
  };

  const addEnvironment = () => {
    const name = window.prompt('Environment name');
    if (!name) {
      return;
    }

    const nextEnvironment = {
      id: createId('environment'),
      name,
      variables: {},
      active: false,
    };

    setEnvironments((currentEnvironments) => [...currentEnvironments, nextEnvironment]);
    if (!activeEnvironmentId) {
      markActiveEnvironment(nextEnvironment.id);
    }
  };

  const removeEnvironment = (environmentId) => {
    setEnvironments((currentEnvironments) => {
      const nextEnvironments = currentEnvironments.filter((environment) => environment.id !== environmentId);

      if (activeEnvironmentId === environmentId) {
        const nextActive = nextEnvironments[0]?.id ?? '';
        setActiveEnvironmentId(nextActive);
        return nextEnvironments.map((environment) => ({
          ...environment,
          active: environment.id === nextActive,
        }));
      }

      return nextEnvironments;
    });
  };

  const updateVariableRows = (rows) => {
    if (!activeEnvironment) {
      setVariableRows(rows);
      return;
    }

    setVariableRows(rows);

    setEnvironments((currentEnvironments) =>
      currentEnvironments.map((environment) => {
        if (environment.id !== activeEnvironment.id) {
          return environment;
        }

        return {
          ...environment,
          variables: rows.reduce((accumulator, row) => {
            if (row.key) {
              accumulator[row.key] = row.value;
            }

            return accumulator;
          }, {}),
        };
      }),
    );
  };

  return (
    <div className="sidebar-section">
      <div className="sidebar-section__header">
        <div>
          <p className="sidebar-label">Environments</p>
          <h3>Environments</h3>
        </div>
        <button className="btn btn--secondary btn--small sidebar-action" type="button" onClick={addEnvironment}>
          Add Environment
        </button>
      </div>

      {environments.length ? (
        <>
          <label className="field field--compact">
            <span>Active Environment</span>
            <select value={activeEnvironmentId} onChange={(event) => markActiveEnvironment(event.target.value)}>
              {environments.map((environment) => (
                <option key={environment.id} value={environment.id}>
                  {environment.name}
                </option>
              ))}
            </select>
          </label>

          {activeEnvironment ? (
            <div className="environment-editor">
              <div className="environment-editor__header">
                <strong>{activeEnvironment.name}</strong>
                <button className="btn btn--ghost btn--small environment-delete-btn" type="button" onClick={() => removeEnvironment(activeEnvironment.id)}>
                  Delete
                </button>
              </div>

              <div className="environment-grid" role="table" aria-label="Environment variables">
                <div className="environment-grid__head" role="row">
                  <div role="columnheader">Key</div>
                  <div role="columnheader">Value</div>
                  <div role="columnheader" />
                </div>

                {variableRows.map((row, index) => (
                  <div className="environment-grid__row" role="row" key={index}>
                    <input
                      className="environment-grid__input"
                      value={row.key}
                      onChange={(event) => {
                        const nextRows = [...variableRows];
                        nextRows[index] = { ...nextRows[index], key: event.target.value };
                        updateVariableRows(nextRows);
                      }}
                      placeholder="Key"
                    />
                    <input
                      className="environment-grid__input"
                      value={row.value}
                      onChange={(event) => {
                        const nextRows = [...variableRows];
                        nextRows[index] = { ...nextRows[index], value: event.target.value };
                        updateVariableRows(nextRows);
                      }}
                      placeholder="Value"
                    />
                    <button
                      className="btn btn--ghost btn--small environment-grid__delete"
                      type="button"
                      onClick={() => updateVariableRows(variableRows.filter((_, rowIndex) => rowIndex !== index))}
                    >
                      Delete
                    </button>
                  </div>
                ))}

                <button
                  className="btn btn--secondary btn--small environment-grid__add"
                  type="button"
                  onClick={() => updateVariableRows([...variableRows, { key: '', value: '' }])}
                >
                  Add Variable
                </button>
              </div>
            </div>
          ) : (
            <div className="sidebar-empty">Choose or create an environment to edit variables.</div>
          )}
        </>
      ) : (
        <div className="sidebar-empty">No environments yet. Add one to use {'{{VARIABLE}}'} substitution.</div>
      )}
    </div>
  );
}

export default EnvironmentPanel;