import React, { useState } from 'react';

const RuleBuilder = ({ onChange }) => {
  const [conditions, setConditions] = useState([
    { id: 1, field: 'user.role', operator: '==', value: '' },
  ]);

  const emit = (next) => {
    setConditions(next);
    onChange?.(next);
  };

  const updateRow = (id, key, val) => {
    emit(conditions.map((c) => (c.id === id ? { ...c, [key]: val } : c)));
  };

  const addCondition = () => {
    emit([...conditions, { id: Date.now(), field: 'user.role', operator: '==', value: '' }]);
  };

  const removeCondition = (id) => {
    emit(conditions.length > 1 ? conditions.filter((c) => c.id !== id) : conditions);
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold text-lg mb-2">Rule Builder</h3>
      <div className="text-gray-600 text-sm mb-4">
        Construct IF/AND/OR logic for routing and automation rules.
      </div>
      <div className="border p-4 rounded bg-gray-50 space-y-2">
        {conditions.map((cond, idx) => (
          <div key={cond.id} className="flex flex-wrap gap-2 items-center">
            <span className="font-bold w-8">{idx === 0 ? 'IF' : 'AND'}</span>
            <select
              value={cond.field}
              onChange={(e) => updateRow(cond.id, 'field', e.target.value)}
              className="border p-1 rounded bg-white"
            >
              <option value="user.role">user.role</option>
              <option value="payment.amount">payment.amount</option>
              <option value="student.attendance">student.attendance</option>
            </select>
            <select
              value={cond.operator}
              onChange={(e) => updateRow(cond.id, 'operator', e.target.value)}
              className="border p-1 rounded bg-white"
            >
              <option value="==">==</option>
              <option value="!=">!=</option>
              <option value=">">&gt;</option>
              <option value="<">&lt;</option>
            </select>
            <input
              type="text"
              value={cond.value}
              onChange={(e) => updateRow(cond.id, 'value', e.target.value)}
              className="border p-1 rounded w-32 bg-white"
              placeholder="Value"
            />
            <button
              type="button"
              onClick={() => removeCondition(cond.id)}
              aria-label="Remove condition"
              className="text-red-500 px-1"
            >
              ✕
            </button>
          </div>
        ))}
        <button type="button" onClick={addCondition} className="text-sm text-indigo-600 font-medium">
          + Add Condition
        </button>
      </div>
    </div>
  );
};

export default RuleBuilder;
