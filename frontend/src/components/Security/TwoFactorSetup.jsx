import React, { useState } from 'react';
import { Shield, Key, CheckCircle } from 'lucide-react';
import Button from '../Button/Button';
import api from "../../services/apiClient";

const isSafeImageUrl = (url) => {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const TwoFactorSetup = () => {
  const [step, setStep] = useState('initial'); 
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const initiateSetup = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/security/2fa/setup');
      const payload = res?.data?.data || res?.data || {};
      const nextQr = payload.qrCodeUrl || payload.qrCode || '';
      const nextSecret = payload.secret || '';
      if (!nextQr && !nextSecret) {
        setError('Two-factor authentication setup is not available yet.');
        return;
      }
      setQrCode(nextQr);
      setSecret(nextSecret);
      setStep('setup');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to initiate 2FA setup');
    } finally {
      setLoading(false);
    }
  };

  const verifySetup = async () => {
    const trimmed = token.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setError('Enter the 6-digit verification code from your authenticator app.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await api.post('/security/2fa/verify', { token: trimmed });
      setStep('complete');
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid token. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'complete') {
    return (
      <div className="p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-4">
        <CheckCircle className="text-green-500 w-8 h-8" />
        <div>
          <h3 className="font-semibold text-green-900 dark:text-green-100">Two-Factor Authentication Enabled</h3>
          <p className="text-green-700 dark:text-green-300 text-sm mt-1">Your account is now protected with 2FA.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-lg">
          <Shield size={24} />
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white text-lg">Two-Factor Authentication (2FA)</h3>
      </div>
      
      {step === 'initial' && (
        <>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Add an extra layer of security to your account. Once enabled, you'll be required to enter both your password and an authentication code from your mobile app to sign in.
          </p>
          <Button onClick={initiateSetup} isLoading={loading} className="flex items-center gap-2">
            <Key size={18} /> Setup Authenticator App
          </Button>
          {error && <p role="alert" className="text-red-500 text-sm mt-3">{error}</p>}
        </>
      )}

      {step === 'setup' && (
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            1. Scan this QR code with your Authenticator App (Google Authenticator, Authy, etc.)
          </p>
          <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg inline-block">
            {isSafeImageUrl(qrCode) ? (
              <img src={qrCode} alt="Two-factor authentication QR code" className="w-48 h-48 bg-white rounded border" />
            ) : (
              <div className="w-48 h-48 bg-white flex flex-col items-center justify-center border text-xs text-gray-500 p-3 text-center gap-2">
                <span>QR code image unavailable. Enter this setup key manually:</span>
                {secret && <code className="font-mono text-gray-800 break-all">{secret}</code>}
              </div>
            )}
          </div>
          {secret && isSafeImageUrl(qrCode) && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Manual key: <code className="font-mono select-all">{secret}</code>
            </p>
          )}
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-4">
            2. Enter the 6-digit code from your app below to verify:
          </p>
          <div className="flex gap-2 max-w-sm">
            <input 
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={token}
              onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="flex-1 px-4 py-2 border rounded-lg dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            />
            <Button onClick={verifySetup} isLoading={loading}>Verify</Button>
          </div>
          {error && <p role="alert" className="text-red-500 text-sm">{error}</p>}
        </div>
      )}
    </div>
  );
};

export default TwoFactorSetup;
