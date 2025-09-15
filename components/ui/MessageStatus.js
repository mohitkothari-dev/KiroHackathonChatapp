import React from 'react';

const MessageStatus = ({ 
  status = 'sent', // 'sending', 'sent', 'delivered', 'error'
  timestamp = null,
  className = "",
  transparent = false
}) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'sending':
        return (
          <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        );
      case 'sent':
        return <span className={transparent ? "text-white/60" : "text-gray-400"}>✓</span>;
      case 'delivered':
        return <span className={transparent ? "text-blue-300" : "text-blue-400"}>✓✓</span>;
      case 'error':
        return (
          <svg className="w-3 h-3 text-red-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'sending':
        return 'Sending...';
      case 'sent':
        return 'Sent';
      case 'delivered':
        return 'Delivered';
      case 'error':
        return 'Failed to send';
      default:
        return '';
    }
  };

  return (
    <div className={`flex items-center space-x-1 text-xs ${className}`}>
      {getStatusIcon()}
      <span className={transparent ? "text-white/60" : "text-gray-400"}>{getStatusText()}</span>
      {timestamp && (
        <span className={transparent ? "text-white/50" : "text-gray-300"}>
          • {new Date(timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </span>
      )}
    </div>
  );
};

export default MessageStatus;