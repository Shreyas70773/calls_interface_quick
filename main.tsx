import React, { useState } from 'react';
import { Phone, PhoneCall, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function TwilioCallManager() {
  const [accountSid, setAccountSid] = useState('');
  const [authToken, setAuthToken] = useState('');
  const [fromNumber, setFromNumber] = useState('');
  const [toNumber, setToNumber] = useState('');
  const [twimlUrl, setTwimlUrl] = useState('http://demo.twilio.com/docs/voice.xml');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  
  // State for verifying caller ID
  const [verifyNumber, setVerifyNumber] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyError, setVerifyError] = useState(null);

  const makeCall = async () => {
    if (!accountSid || !authToken || !fromNumber || !toNumber) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const credentials = btoa(`${accountSid}:${authToken}`);
      
      const formData = new URLSearchParams();
      formData.append('To', toNumber);
      formData.append('From', fromNumber);
      formData.append('Url', twimlUrl);

      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls.json`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${credentials}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: formData.toString()
        }
      );

      const data = await response.json();

      if (response.ok) {
        setResult(data);
        setError(null);
      } else {
        setError(data.message || 'Failed to make call');
        setResult(null);
      }
    } catch (err) {
      setError(`Error: ${err.message}`);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const verifyCallerId = async () => {
    if (!accountSid || !authToken || !verifyNumber) {
      setVerifyError('Please fill in Account SID, Auth Token, and phone number to verify');
      return;
    }

    setVerifyLoading(true);
    setVerifyError(null);
    setVerifyResult(null);

    try {
      const credentials = btoa(`${accountSid}:${authToken}`);
      
      const formData = new URLSearchParams();
      formData.append('PhoneNumber', verifyNumber);
      formData.append('CallDelay', '0');

      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/OutgoingCallerIds.json`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${credentials}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: formData.toString()
        }
      );

      const data = await response.json();

      if (response.ok) {
        setVerifyResult(data);
        setVerifyError(null);
      } else {
        setVerifyError(data.message || 'Failed to verify caller ID');
        setVerifyResult(null);
      }
    } catch (err) {
      setVerifyError(`Error: ${err.message}`);
      setVerifyResult(null);
    } finally {
      setVerifyLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <Phone className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-800">Twilio Call Manager</h1>
          </div>

          {/* Instructions */}
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <div className="flex">
              <AlertCircle className="w-5 h-5 text-yellow-400 mr-3 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-yellow-800 mb-2">Important Notes:</h3>
                <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
                  <li><strong>Trial accounts</strong> can only call verified phone numbers</li>
                  <li>Use the "Verify Caller ID" section below to verify recipient numbers first</li>
                  <li><strong>Upgrade your account</strong> to call any number without verification</li>
                  <li>Phone numbers must be in E.164 format (e.g., +15555551234)</li>
                  <li>Get your credentials from: <a href="https://console.twilio.com" target="_blank" rel="noopener noreferrer" className="underline">console.twilio.com</a></li>
                </ul>
              </div>
            </div>
          </div>

          {/* Credentials Section */}
          <div className="space-y-4 mb-6">
            <h2 className="text-xl font-semibold text-gray-700 mb-3">Twilio Credentials</h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account SID
              </label>
              <input
                type="text"
                value={accountSid}
                onChange={(e) => setAccountSid(e.target.value)}
                placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Auth Token
              </label>
              <input
                type="password"
                value={authToken}
                onChange={(e) => setAuthToken(e.target.value)}
                placeholder="Your auth token"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Verify Caller ID Section */}
          <div className="bg-blue-50 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-blue-600" />
              Verify Caller ID (For Trial Accounts)
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Verify the recipient's phone number before calling. You'll receive a verification call.
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number to Verify
                </label>
                <input
                  type="tel"
                  value={verifyNumber}
                  onChange={(e) => setVerifyNumber(e.target.value)}
                  placeholder="+15555551234"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <button
                onClick={verifyCallerId}
                disabled={verifyLoading}
                className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
              >
                {verifyLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Sending Verification Call...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Send Verification Call
                  </>
                )}
              </button>

              {verifyResult && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-800 mb-2">Verification Initiated!</h3>
                  <p className="text-sm text-green-700 mb-2">
                    Check your phone for a verification call. Enter the code: <strong>{verifyResult.validation_code}</strong>
                  </p>
                  <p className="text-xs text-green-600">
                    Call SID: {verifyResult.call_sid}
                  </p>
                </div>
              )}

              {verifyError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-red-700">{verifyError}</p>
                </div>
              )}
            </div>
          </div>

          {/* Make Call Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-700 mb-3">Make a Call</h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                From (Your Twilio Number)
              </label>
              <input
                type="tel"
                value={fromNumber}
                onChange={(e) => setFromNumber(e.target.value)}
                placeholder="+15555550123"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                To (Recipient's Number - Must be verified for trial accounts)
              </label>
              <input
                type="tel"
                value={toNumber}
                onChange={(e) => setToNumber(e.target.value)}
                placeholder="+15555551234"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                TwiML URL (What to say during call)
              </label>
              <input
                type="url"
                value={twimlUrl}
                onChange={(e) => setTwimlUrl(e.target.value)}
                placeholder="http://demo.twilio.com/docs/voice.xml"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Default URL plays a demo message. You can create custom TwiML at your own URL.
              </p>
            </div>

            <button
              onClick={makeCall}
              disabled={loading}
              className="w-full bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Making Call...
                </>
              ) : (
                <>
                  <PhoneCall className="w-5 h-5" />
                  Make Call Now
                </>
              )}
            </button>
          </div>

          {/* Results */}
          {result && (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-800 mb-2">Call Initiated Successfully!</h3>
              <div className="text-sm text-green-700 space-y-1">
                <p><strong>Call SID:</strong> {result.sid}</p>
                <p><strong>Status:</strong> {result.status}</p>
                <p><strong>From:</strong> {result.from}</p>
                <p><strong>To:</strong> {result.to}</p>
                <p><strong>Direction:</strong> {result.direction}</p>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-semibold text-red-800 mb-2">Error</h3>
              <p className="text-sm text-red-700">{error}</p>
              <div className="mt-3 text-xs text-red-600">
                <p><strong>Common issues:</strong></p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Trial accounts must verify recipient numbers first (use section above)</li>
                  <li>Check that phone numbers are in E.164 format (+15555551234)</li>
                  <li>Verify your Account SID and Auth Token are correct</li>
                  <li>Ensure "From" number is a Twilio number you own</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-3">Quick Links</h3>
          <div className="space-y-2 text-sm">
            <a href="https://console.twilio.com" target="_blank" rel="noopener noreferrer" className="block text-indigo-600 hover:underline">
              → Twilio Console (Get credentials)
            </a>
            <a href="https://console.twilio.com/us1/develop/phone-numbers/manage/verified" target="_blank" rel="noopener noreferrer" className="block text-indigo-600 hover:underline">
              → View Verified Caller IDs
            </a>
            <a href="https://console.twilio.com/us1/develop/phone-numbers/manage/incoming" target="_blank" rel="noopener noreferrer" className="block text-indigo-600 hover:underline">
              → Buy/Manage Twilio Phone Numbers
            </a>
            <a href="https://console.twilio.com/billing/overview" target="_blank" rel="noopener noreferrer" className="block text-indigo-600 hover:underline">
              → Upgrade Your Account (Remove restrictions)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
