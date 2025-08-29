'use client';

import { useState, useEffect } from 'react';
import AudioRecorderButton from '@/components/AudioRecorderButton';
import SettingsModal from '@/components/SettingsModal';

export default function Home() {
  const [text, setText] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [apiUrl, setApiUrl] = useState('http://localhost:8080/v1/enterprise/dictate');

  // Load settings from localStorage
  useEffect(() => {
    const savedApiKey = localStorage.getItem('apiKey') || '';
    const savedApiUrl = localStorage.getItem('apiUrl') || 'http://localhost:8080/v1/enterprise/dictate';
    setApiKey(savedApiKey);
    setApiUrl(savedApiUrl);
  }, []);

  // Save settings to localStorage
  const handleApiKeyChange = (key: string) => {
    setApiKey(key);
    localStorage.setItem('apiKey', key);
  };

  const handleApiUrlChange = (url: string) => {
    setApiUrl(url);
    localStorage.setItem('apiUrl', url);
  };

  const handleTranscriptionReceived = (transcribedText: string) => {
    setText(prevText => {
      // Add transcribed text at cursor position or at the end
      return prevText + (prevText ? ' ' : '') + transcribedText;
    });
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <SettingsModal
        apiKey={apiKey}
        apiUrl={apiUrl}
        onApiKeyChange={handleApiKeyChange}
        onApiUrlChange={handleApiUrlChange}
      />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Monologue Text Web App
          </h1>
          <p className="text-gray-600">
            Click the microphone to record and transcribe your voice
          </p>
        </div>

        {!apiKey && (
          <div className="mb-6 p-4 bg-yellow-100 border border-yellow-400 rounded-lg">
            <p className="text-yellow-800">
              ⚠️ Please configure your API key in the settings (top right corner)
            </p>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-xl p-6">
          <div className="mb-6">
            <label htmlFor="textInput" className="block text-sm font-medium text-gray-700 mb-2">
              Transcribed Text
            </label>
            <textarea
              id="textInput"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Your transcribed text will appear here..."
              className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div className="flex justify-center">
            {apiKey ? (
              <AudioRecorderButton
                onTranscriptionReceived={handleTranscriptionReceived}
                apiKey={apiKey}
                apiUrl={apiUrl}
              />
            ) : (
              <div className="text-center">
                <p className="text-gray-500 mb-2">Configure API settings to enable recording</p>
                <button
                  onClick={() => document.querySelector<HTMLButtonElement>('[aria-label="Settings"]')?.click()}
                  className="text-blue-500 hover:text-blue-600 underline"
                >
                  Open Settings
                </button>
              </div>
            )}
          </div>

          {text && (
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(text);
                  alert('Text copied to clipboard!');
                }}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Copy Text
              </button>
              <button
                onClick={() => setText('')}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        <div className="mt-8 text-center text-sm text-gray-600">
          <p>Powered by Monologue Enterprise Dictate API</p>
        </div>
      </div>
    </main>
  );
}
