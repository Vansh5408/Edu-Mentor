import React, { useEffect } from 'react';
import { usePrivacy } from '../../context/PrivacyContext';

const PrivacyCenter = () => {
  const { profile, fetchProfile, updateConsent } = usePrivacy();

  useEffect(() => {
    fetchProfile();
  }, []);

  if (!profile) return <div className="p-8 text-center text-gray-500">Loading Privacy Center...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Privacy & Data Governance Center</h1>
        <p className="text-gray-500 mt-2">Manage your data, privacy preferences, and consents in one place.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
          <h2 className="font-semibold text-lg text-gray-800">Your Privacy Settings</h2>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b">
            <div>
              <div className="font-medium text-gray-900">Profile Visibility</div>
              <div className="text-sm text-gray-500">Control who can see your profile details.</div>
            </div>
            <select className="border border-gray-300 rounded p-2 text-sm bg-white" defaultValue={profile.profileVisibility}>
              <option value="Public">Public</option>
              <option value="Organization">Organization Only</option>
              <option value="Private">Private</option>
            </select>
          </div>

          <div className="flex justify-between items-center pb-4 border-b">
            <div>
              <div className="font-medium text-gray-900">AI Personalization</div>
              <div className="text-sm text-gray-500">Allow AI models to use your learning data for personalized recommendations.</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked={profile.aiPersonalizationSettings?.allowPersonalizedRecommendations} />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          <div className="flex justify-between items-center pb-4 border-b">
            <div>
              <div className="font-medium text-gray-900">Marketing Communications</div>
              <div className="text-sm text-gray-500">Receive emails about new courses and offers.</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked={profile.communicationPreferences?.emailMarketing} />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          <div className="pt-2">
            <button className="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700 transition">Save Preferences</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyCenter;
