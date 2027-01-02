import React, { useEffect } from 'react';
import { usePrivacy } from '../../context/PrivacyContext';

const PrivacyCenter = () => {
  const { profile, loading, error, fetchProfile } = usePrivacy();

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  if (loading && !profile) {
    return <div className="p-8 text-center text-gray-500">Loading Privacy Center...</div>;
  }

  if (error && !profile) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <div role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!profile) {
    return <div className="p-8 text-center text-gray-500">Privacy preferences are unavailable right now.</div>;
  }

  const visibility = profile.profileVisibility || 'Organization';
  const aiPersonalization = Boolean(profile.aiPersonalizationSettings?.allowPersonalizedRecommendations);
  const emailMarketing = Boolean(profile.communicationPreferences?.emailMarketing);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Privacy &amp; Data Governance Center</h1>
        <p className="text-gray-500 mt-2">View your current privacy preferences and consent defaults.</p>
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
            <span className="px-3 py-1 rounded-md bg-gray-100 text-gray-700 text-sm font-medium">
              {visibility}
            </span>
          </div>

          <div className="flex justify-between items-center pb-4 border-b">
            <div>
              <div className="font-medium text-gray-900">AI Personalization</div>
              <div className="text-sm text-gray-500">Allow AI models to use your learning data for personalized recommendations.</div>
            </div>
            <span className={`px-3 py-1 rounded-md text-sm font-medium ${aiPersonalization ? 'bg-indigo-50 text-indigo-700' : 'bg-gray-100 text-gray-600'}`}>
              {aiPersonalization ? 'Enabled' : 'Disabled'}
            </span>
          </div>

          <div className="flex justify-between items-center pb-4 border-b">
            <div>
              <div className="font-medium text-gray-900">Marketing Communications</div>
              <div className="text-sm text-gray-500">Receive emails about new courses and offers.</div>
            </div>
            <span className={`px-3 py-1 rounded-md text-sm font-medium ${emailMarketing ? 'bg-indigo-50 text-indigo-700' : 'bg-gray-100 text-gray-600'}`}>
              {emailMarketing ? 'Enabled' : 'Disabled'}
            </span>
          </div>

          <div className="pt-2 text-sm text-gray-500">
            Self-service preference updates are not yet enabled on the server. To change these settings or request data updates, submit a request from Data Requests.
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyCenter;
