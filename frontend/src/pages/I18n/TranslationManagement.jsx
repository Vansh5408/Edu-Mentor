import React, { useEffect, useState, useCallback } from 'react';
import { FiRotateCcw, FiSave, FiPlus } from 'react-icons/fi';
import api from '../../services/apiClient';

const TranslationManagement = () => {
  const [languages, setLanguages] = useState([]);
  const [selectedLang, setSelectedLang] = useState('en');
  const [moduleName, setModuleName] = useState('common');
  const [originalEntries, setOriginalEntries] = useState({});
  const [draftEntries, setDraftEntries] = useState({});
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    let active = true;
    const fetchLanguages = async () => {
      try {
        const res = await api.get('/i18n/languages');
        if (!active) return;
        const list = Array.isArray(res?.data?.data) ? res.data.data : [];
        setLanguages(list);
        if (list.length > 0 && !list.some((l) => l.code === 'en')) {
          setSelectedLang(list[0].code);
        }
      } catch {
        if (active) setLanguages([]);
      }
    };
    fetchLanguages();
    return () => { active = false; };
  }, []);

  const loadTranslations = useCallback(async () => {
    setLoading(true);
    setError('');
    setStatusMessage('');
    try {
      const res = await api.get(`/i18n/translations/${encodeURIComponent(selectedLang)}`, {
        params: { module: moduleName },
      });
      const dict = res?.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : {};
      setOriginalEntries(dict);
      setDraftEntries({ ...dict });
    } catch (err) {
      setOriginalEntries({});
      setDraftEntries({});
      setError(err?.response?.data?.message || err?.message || 'Failed to load translations.');
    } finally {
      setLoading(false);
    }
  }, [selectedLang, moduleName]);

  useEffect(() => {
    loadTranslations();
  }, [loadTranslations]);

  const keys = Object.keys(draftEntries).sort();
  const dirtyKeys = keys.filter((k) => draftEntries[k] !== originalEntries[k]);

  const handleValueChange = (key, value) => {
    setDraftEntries((prev) => ({ ...prev, [key]: value }));
    setStatusMessage('');
  };

  const handleRevertKey = (key) => {
    if (key in originalEntries) {
      setDraftEntries((prev) => ({ ...prev, [key]: originalEntries[key] }));
    } else {
      setDraftEntries((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleAddKey = (e) => {
    e.preventDefault();
    const k = newKey.trim();
    if (!k) return;
    setDraftEntries((prev) => ({ ...prev, [k]: newValue }));
    setNewKey('');
    setNewValue('');
    setStatusMessage('');
  };

  const handleSaveAll = async () => {
    if (dirtyKeys.length === 0) return;
    setSaving(true);
    setError('');
    setStatusMessage('');
    try {
      await Promise.all(
        dirtyKeys.map((key) =>
          api.post('/i18n/translations', {
            key,
            language: selectedLang,
            value: draftEntries[key],
            module: moduleName,
          })
        )
      );
      setStatusMessage(`Saved ${dirtyKeys.length} translation update${dirtyKeys.length === 1 ? '' : 's'}.`);
      await loadTranslations();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save translations.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Translation Management</h1>
          <p className="text-gray-500 text-sm">Edit and save approved localization strings per language and module.</p>
        </div>
        <button
          type="button"
          onClick={handleSaveAll}
          disabled={saving || dirtyKeys.length === 0}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium disabled:opacity-50"
        >
          <FiSave /> {saving ? 'Saving...' : `Save All${dirtyKeys.length > 0 ? ` (${dirtyKeys.length})` : ''}`}
        </button>
      </div>

      <div className="flex flex-wrap gap-4 items-end bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Language</label>
          <select
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
            className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm"
          >
            {languages.length > 0 ? (
              languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name || lang.code} ({lang.code})
                </option>
              ))
            ) : (
              <>
                <option value="en">English (en)</option>
                <option value="hi">Hindi (hi)</option>
              </>
            )}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Module</label>
          <input
            type="text"
            value={moduleName}
            onChange={(e) => setModuleName(e.target.value)}
            className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm"
          />
        </div>
      </div>

      <form onSubmit={handleAddKey} className="flex flex-wrap gap-3 bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
        <input
          type="text"
          value={newKey}
          onChange={(e) => setNewKey(e.target.value)}
          placeholder="New key (e.g. COMMON.WELCOME)"
          className="flex-1 min-w-[200px] bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm font-mono"
        />
        <input
          type="text"
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          placeholder="Translated text"
          className="flex-1 min-w-[200px] bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={!newKey.trim()}
          className="flex items-center gap-1.5 bg-gray-900 dark:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
        >
          <FiPlus /> Add Entry
        </button>
      </form>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}
      {statusMessage && (
        <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">{statusMessage}</div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-500 text-sm">Loading translations...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="p-4 font-semibold text-gray-700 dark:text-gray-300 w-1/3">Key</th>
                <th className="p-4 font-semibold text-gray-700 dark:text-gray-300">Value ({selectedLang})</th>
                <th className="p-4 font-semibold text-gray-700 dark:text-gray-300 w-28 text-center">State</th>
                <th className="p-4 font-semibold text-gray-700 dark:text-gray-300 w-24 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {keys.map((key) => {
                const isDirty = draftEntries[key] !== originalEntries[key];
                const isNew = !(key in originalEntries);
                return (
                  <tr key={key}>
                    <td className="p-4 text-gray-600 dark:text-gray-300 font-mono text-xs">{key}</td>
                    <td className="p-4">
                      <input
                        type="text"
                        value={draftEntries[key] ?? ''}
                        onChange={(e) => handleValueChange(key, e.target.value)}
                        className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded px-3 py-1.5 focus:ring-1 focus:ring-blue-500"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        isNew ? 'bg-blue-100 text-blue-700' : isDirty ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {isNew ? 'New' : isDirty ? 'Modified' : 'Saved'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {isDirty && (
                        <button
                          type="button"
                          onClick={() => handleRevertKey(key)}
                          title="Revert change"
                          className="p-1.5 text-gray-600 bg-gray-100 rounded hover:bg-gray-200 inline-flex items-center"
                        >
                          <FiRotateCcw />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {keys.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-10 text-center text-gray-500">
                    No approved translations found for "{selectedLang}" in module "{moduleName}". Add an entry above to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default TranslationManagement;
