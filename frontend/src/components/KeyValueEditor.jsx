import React from 'react';

function KeyValueEditor({
  rows,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
}) {
  const updateRow = (index, field, nextValue) => {
    const nextRows = rows.map((row, rowIndex) => {
      if (rowIndex !== index) {
        return row;
      }

      return {
        ...row,
        [field]: nextValue,
      };
    });

    onChange(nextRows);
  };

  const addRow = () => {
    onChange([...rows, { key: '', value: '' }]);
  };

  const removeRow = (index) => {
    onChange(rows.filter((_, rowIndex) => rowIndex !== index));
  };

  return (
    <div className="kv-editor">
      <div className="kv-editor__rows">
        {rows.map((row, index) => (
          <div className="kv-editor__row" key={index}>
            <input
              className="kv-editor__input"
              value={row.key}
              onChange={(event) => updateRow(index, 'key', event.target.value)}
              placeholder={keyPlaceholder}
            />

            <input
              className="kv-editor__input"
              value={row.value}
              onChange={(event) => updateRow(index, 'value', event.target.value)}
              placeholder={valuePlaceholder}
            />

            <button
              className="btn btn--ghost"
              type="button"
              onClick={() => removeRow(index)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <button
        className="btn btn--secondary"
        type="button"
        onClick={addRow}
      >
        Add Row
      </button>
    </div>
  );
}

export default KeyValueEditor;