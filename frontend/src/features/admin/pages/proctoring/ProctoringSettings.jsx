import React, { useState, useEffect } from 'react';
import api from "../../../../services/apiClient";

const DEFAULT_CONFIG = {
    requireFullscreen: true,
    requireWebcam: false,
    requireMicrophone: false,
    allowReconnect: true,
    thresholds: { maxTabSwitches: 3, maxDisconnectDuration: 300, warningThreshold: 2 },
    autoSubmitRules: { onMaxTabSwitches: true, onMaxDisconnect: true }
};

const ProctoringSettings = () => {
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [feedback, setFeedback] = useState({ type: '', text: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let active = true;
        api.get('/proctoring/config')
            .then(res => {
                if (!active) return;
                const data = res?.data?.data;
                setConfig({
                    ...DEFAULT_CONFIG,
                    ...(data || {}),
                    thresholds: { ...DEFAULT_CONFIG.thresholds, ...(data?.thresholds || {}) },
                    autoSubmitRules: { ...DEFAULT_CONFIG.autoSubmitRules, ...(data?.autoSubmitRules || {}) },
                });
            })
            .catch(err => {
                if (!active) return;
                console.error(err);
                setLoadError(err.response?.data?.message || err.message || 'Failed to load proctoring configuration.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setFeedback({ type: '', text: '' });
        try {
            await api.put('/proctoring/config', config);
            setFeedback({ type: 'success', text: 'Settings saved successfully.' });
        } catch (err) {
            console.error(err);
            setFeedback({ type: 'error', text: err.response?.data?.message || err.message || 'Failed to save settings.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-6">Loading...</div>;
    if (loadError || !config) {
        return (
            <div className="p-6 max-w-2xl">
                <h1 className="text-3xl font-bold mb-4">Proctoring Configuration</h1>
                <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                    {loadError || 'Unable to load proctoring configuration.'}
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-2xl">
            <h1 className="text-3xl font-bold mb-6">Proctoring Configuration</h1>
            {feedback.text && (
                <div className={`mb-4 px-4 py-3 rounded-lg text-sm border ${feedback.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                    {feedback.text}
                </div>
            )}
            <form onSubmit={handleSave} className="bg-white shadow rounded-lg p-6 space-y-6">
                
                <h3 className="text-xl font-semibold border-b pb-2">Hardware Requirements</h3>
                <div className="flex items-center space-x-3">
                    <input type="checkbox" checked={Boolean(config.requireWebcam)} onChange={e => setConfig({...config, requireWebcam: e.target.checked})} className="h-4 w-4" />
                    <label>Require Webcam (Consent required)</label>
                </div>
                <div className="flex items-center space-x-3">
                    <input type="checkbox" checked={Boolean(config.requireMicrophone)} onChange={e => setConfig({...config, requireMicrophone: e.target.checked})} className="h-4 w-4" />
                    <label>Require Microphone (Consent required)</label>
                </div>

                <h3 className="text-xl font-semibold border-b pb-2 mt-6">Environment Restrictions</h3>
                <div className="flex items-center space-x-3">
                    <input type="checkbox" checked={Boolean(config.requireFullscreen)} onChange={e => setConfig({...config, requireFullscreen: e.target.checked})} className="h-4 w-4" />
                    <label>Enforce Fullscreen Mode</label>
                </div>
                
                <div>
                    <label className="block text-sm font-medium mb-1">Max Allowed Tab Switches</label>
                    <input type="number" min="0" value={config.thresholds?.maxTabSwitches ?? 0} onChange={e => setConfig({...config, thresholds: {...config.thresholds, maxTabSwitches: Math.max(0, parseInt(e.target.value, 10) || 0)}})} className="border rounded px-3 py-2 w-full" />
                </div>

                <h3 className="text-xl font-semibold border-b pb-2 mt-6">Automated Actions</h3>
                <div className="flex items-center space-x-3">
                    <input type="checkbox" checked={Boolean(config.autoSubmitRules?.onMaxTabSwitches)} onChange={e => setConfig({...config, autoSubmitRules: {...config.autoSubmitRules, onMaxTabSwitches: e.target.checked}})} className="h-4 w-4" />
                    <label>Auto-submit exam if max tab switches exceeded</label>
                </div>

                <button type="submit" disabled={saving} className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 disabled:opacity-60">
                    {saving ? 'Saving...' : 'Save Configuration'}
                </button>
            </form>
        </div>
    );
};

export default ProctoringSettings;
