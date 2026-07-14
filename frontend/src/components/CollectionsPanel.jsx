import React, { useEffect, useMemo, useState } from 'react';
import { loadCollections, saveCollections } from '../storage.js';

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function CollectionsPanel({ collections, setCollections, onLoadRequest }) {
  const [expandedCollections, setExpandedCollections] = useState([]);

  useEffect(() => {
    const storedCollections = loadCollections();
    if (storedCollections.length) {
      setCollections(storedCollections);
    }
  }, [setCollections]);

  useEffect(() => {
    saveCollections(collections);
  }, [collections]);

  const collectionCount = useMemo(() => collections.length, [collections]);

  const toggleCollection = (collectionId) => {
    setExpandedCollections((currentExpanded) =>
      currentExpanded.includes(collectionId)
        ? currentExpanded.filter((id) => id !== collectionId)
        : [...currentExpanded, collectionId],
    );
  };

  const addCollection = () => {
    const name = window.prompt('Collection name');
    if (!name) {
      return;
    }

    setCollections((currentCollections) => [
      ...currentCollections,
      { id: createId('collection'), name, requests: [] },
    ]);
  };

  const removeCollection = (collectionId) => {
    setCollections((currentCollections) => currentCollections.filter((collection) => collection.id !== collectionId));
  };

  const removeRequest = (collectionId, requestId) => {
    setCollections((currentCollections) =>
      currentCollections.map((collection) => {
        if (collection.id !== collectionId) {
          return collection;
        }

        return {
          ...collection,
          requests: collection.requests.filter((request) => request.id !== requestId),
        };
      }),
    );
  };

  return (
    <div className="sidebar-section">
      <div className="sidebar-section__header">
        <div>
          <p className="sidebar-label">Collections</p>
          <h3>Collections</h3>
        </div>
        <button className="btn btn--secondary btn--small sidebar-action" type="button" onClick={addCollection}>
          Add Collection
        </button>
      </div>

      {!collectionCount ? (
        <div className="sidebar-empty">No collections yet. Add one to start saving requests.</div>
      ) : (
        <div className="sidebar-tree">
          {collections.map((collection) => {
            const isExpanded = expandedCollections.includes(collection.id);

            return (
              <div className="tree-card" key={collection.id}>
                <div className="tree-card__row">
                  <button className="tree-card__toggle" type="button" onClick={() => toggleCollection(collection.id)}>
                    {isExpanded ? '▾' : '▸'}
                  </button>
                  <button className="tree-card__title" type="button" onClick={() => toggleCollection(collection.id)}>
                    <span>{collection.name}</span>
                  </button>
                  <button className="btn btn--ghost btn--small" type="button" onClick={() => removeCollection(collection.id)}>
                    Delete
                  </button>
                </div>

                {isExpanded && (
                  <div className="tree-card__children">
                    {collection.requests.length ? (
                      collection.requests.map((request) => (
                        <div className="tree-card__request" key={request.id}>
                          <button className="tree-card__request-title" type="button" onClick={() => onLoadRequest(request)}>
                            <span className={`method-tag method-tag--${request.method.toLowerCase()}`}>{request.method}</span>
                            <span>{request.name}</span>
                          </button>
                          <button
                            className="btn btn--ghost btn--small"
                            type="button"
                            onClick={() => removeRequest(collection.id, request.id)}
                          >
                            Delete
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="sidebar-empty sidebar-empty--nested">No saved requests in this collection.</div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CollectionsPanel;
