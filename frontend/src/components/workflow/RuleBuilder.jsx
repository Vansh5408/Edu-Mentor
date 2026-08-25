import React from 'react';

const RuleBuilder = () => {
  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold text-lg mb-2">Rule Builder</h3>
      <div className="text-gray-600 text-sm mb-4">
        Construct IF/AND/OR logic for routing and automation rules.
      </div>
      <div className="border p-4 rounded bg-gray-50">
        <div className="flex gap-2 items-center mb-2">
          <span className="font-bold">IF</span>
          <select className="border p-1 rounded">
            <option>user.role</option>
            <option>payment.amount</option>
            <option>student.attendance</option>
          </select>
          <select className="border p-1 rounded">
            <option>==</option>
            <option>!=</option>
            <option>&gt;</option>
            <option>&lt;</option>
          </select>
          <input type="text" className="border p-1 rounded w-32" placeholder="Value" />
          <button className="text-red-500">✕</button>
        </div>
        <button className="text-sm text-indigo-600 font-medium">+ Add Condition</button>
      </div>
    </div>
  );
};

export default RuleBuilder;
