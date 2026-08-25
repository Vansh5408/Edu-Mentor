import React, { useState, useEffect } from 'react';
import api from "../../../../services/apiClient";

const ProctoringSettings = () => {
    const [config, setConfig] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        api.get('/proctoring/config').then(res => {
            if (res.data.data) setConfig(res.data.data);
            else {
                
                setConfig({
                    requireFullscreen: true,
                    requireWebcam: false,
                    requireMicrophone: false,
                    allowReconnect: true,
                    thresholds: { maxTabSwitches: 3, maxDisconnectDuration: 300, warningThreshold: 2 },
                    autoSubmitRules: { onMaxTabSwitches: true, onMaxDisconnect: true }
                });
            }
        });
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.put('/proctoring/config', config);
            alert('Settings saved successfully');
        } catch (err) {
            console.error(err);
            alert('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    if (!config) return <div className="p-6">Loading...</div>;

    return (
        <div className="p-6 max-w-2xl">
            <h1 className="text-3xl font-bold mb-6">Proctoring Configuration</h1>
            <form onSubmit={handleSave} className="bg-white shadow rounded-lg p-6 space-y-6">
                
                <h3 className="text-xl font-semibold border-b pb-2">Hardware Requirements</h3>
                <div className="flex items-center space-x-3">
                    <input type="checkbox" checked={config.requireWebcam} onChange={e => setConfig({...config, requireWebcam: e.target.checked})} className="h-4 w-4" />
                    <label>Require Webcam (Consent required)</label>
                </div>
                <div className="flex items-center space-x-3">
                    <input type="checkbox" checked={config.requireMicrophone} onChange={e => setConfig({...config, requireMicrophone: e.target.checked})} className="h-4 w-4" />
                    <label>Require Microphone (Consent required)</label>
                </div>

                <h3 className="text-xl font-semibold border-b pb-2 mt-6">Environment Restrictions</h3>
                <div className="flex items-center space-x-3">
                    <input type="checkbox" checked={config.requireFullscreen} onChange={e => setConfig({...config, requireFullscreen: e.target.checked})} className="h-4 w-4" />
                    <label>Enforce Fullscreen Mode</label>
                </div>
                
                <div>
                    <label className="block text-sm font-medium mb-1">Max Allowed Tab Switches</label>
                    <input type="number" value={config.thresholds.maxTabSwitches} onChange={e => setConfig({...config, thresholds: {...config.thresholds, maxTabSwitches: parseInt(e.target.value)}})} className="border rounded px-3 py-2 w-full" />
                </div>

                <h3 className="text-xl font-semibold border-b pb-2 mt-6">Automated Actions</h3>
                <div className="flex items-center space-x-3">
                    <input type="checkbox" checked={config.autoSubmitRules.onMaxTabSwitches} onChange={e => setConfig({...config, autoSubmitRules: {...config.autoSubmitRules, onMaxTabSwitches: e.target.checked}})} className="h-4 w-4" />
                    <label>Auto-submit exam if max tab switches exceeded</label>
                </div>

                <button type="submit" disabled={saving} className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700">
                    {saving ? 'Saving...' : 'Save Configuration'}
                </button>
            </form>
        </div>
    );
};

export default ProctoringSettings;
