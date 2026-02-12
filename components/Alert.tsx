import React from 'react';
import { ErrorMessage } from '../types';

interface AlertProps {
  message: ErrorMessage;
  onClose?: () => void;
  className?: string;
}

const Alert: React.FC<AlertProps> = ({ message, onClose, className = '' }) => {
  let bgColor = '';
  let borderColor = '';
  let textColor = '';

  switch (message.type) {
    case 'success':
      bgColor = 'bg-green-500/20';
      borderColor = 'border-green-500';
      textColor = 'text-green-300';
      break;
    case 'info':
      bgColor = 'bg-blue-500/20';
      borderColor = 'border-blue-500';
      textColor = 'text-blue-300';
      break;
    case 'warning':
      bgColor = 'bg-yellow-500/20';
      borderColor = 'border-yellow-500';
      textColor = 'text-yellow-300';
      break;
    case 'error':
      bgColor = 'bg-red-500/20';
      borderColor = 'border-red-500';
      textColor = 'text-red-300';
      break;
  }

  return (
    <div
      className={`relative p-4 rounded-lg border-l-4 ${bgColor} ${borderColor} ${textColor} ${className}`}
      role="alert"
    >
      <p className="font-semibold">{message.type.charAt(0).toUpperCase() + message.type.slice(1)}:</p>
      <p>{message.message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-2 right-2 p-1 text-gray-400 hover:text-white transition-colors"
          aria-label="Close alert"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default Alert;