import React from 'react';
import Button from './Button';
import Alert from './Alert';
import { ErrorMessage } from '../types';

interface ApiKeySelectorProps {
  apiKeySelected: boolean;
  onApiKeySelected: () => void;
  isLoading: boolean;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ apiKeySelected, onApiKeySelected, isLoading }) => {
  const [message, setMessage] = React.useState<ErrorMessage | null>(null);

  const handleSelectKey = async () => {
    setMessage(null);
    try {
      await window.aistudio.openSelectKey();
      // Assume success after opening the dialog.
      onApiKeySelected();
    } catch (error) {
      console.error('Error opening API key selector:', error);
      setMessage({
        type: 'error',
        message: 'Failed to open API key selection dialog. Please try again.',
      });
    }
  };

  if (apiKeySelected) {
    return null;
  }

  return (
    <div className="p-6 rounded-xl bg-gray-800 shadow-xl max-w-lg mx-auto mb-8 text-center border border-yellow-500">
      <h2 className="text-2xl font-bold text-yellow-300 mb-4">API Key Required</h2>
      <p className="text-gray-300 mb-6">
        This application uses advanced AI models (like Gemini 3 Pro Image and Veo) that require a paid Google Cloud Project API key.
        Please select your API key to proceed.
      </p>
      {message && (
        <Alert message={message} onClose={() => setMessage(null)} className="mb-4" />
      )}
      <Button
        onClick={handleSelectKey}
        loading={isLoading}
        variant="primary"
        className="w-full mb-4"
        disabled={isLoading}
      >
        Select API Key
      </Button>
      <p className="text-gray-400 text-sm">
        Learn more about billing for Gemini API: {' '}
        <a
          href="https://ai.google.dev/gemini-api/docs/billing"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-400 hover:underline"
        >
          ai.google.dev/gemini-api/docs/billing
        </a>
      </p>
    </div>
  );
};

export default ApiKeySelector;