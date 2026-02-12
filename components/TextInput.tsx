import React from 'react';

interface TextInputProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

const TextInput: React.FC<TextInputProps> = ({ label, id, className = '', ...props }) => {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={`w-full p-3 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-md placeholder-gray-400 min-h-[100px] sm:min-h-[120px] resize-y ${className}`}
        {...props}
      ></textarea>
    </div>
  );
};

export default TextInput;