import React, { useState, useEffect } from 'react';

const KeyboardShortcuts = ({ onToggle }) => {
  const [isVisible, setIsVisible] = useState(false);

  const shortcuts = [
    { key: 'Enter', description: 'Send message' },
    { key: 'Shift + Enter', description: 'New line' },
    { key: 'Escape', description: 'Focus input' },
    { key: 'Ctrl + K', description: 'Clear chat' },
    { key: '/', description: 'Focus input' },
  ];

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Show shortcuts on Ctrl/Cmd + ?
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setIsVisible(!isVisible);
      }
      
      // Hide shortcuts on Escape
      if (e.key === 'Escape' && isVisible) {
        setIsVisible(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible]);

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
    onToggle?.(isVisible);
  };

  if (!isVisible) {
    return (
      <button
        onClick={toggleVisibility}
        className="fixed bottom-4 left-4 z-30 p-2 bg-gray-800 hover:bg-gray-700 text-white rounded-full shadow-lg transition-colors"
        title="Show keyboard shortcuts (Ctrl + /)"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 z-30 bg-white rounded-lg shadow-xl border border-gray-200 p-4 max-w-xs">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-800">Keyboard Shortcuts</h3>
        <button
          onClick={toggleVisibility}
          className="text-gray-400 hover:text-gray-600"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      <div className="space-y-2">
        {shortcuts.map((shortcut, index) => (
          <div key={index} className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{shortcut.description}</span>
            <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs font-mono">
              {shortcut.key}
            </kbd>
          </div>
        ))}
      </div>
      
      <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-500">
        Press <kbd className="px-1 bg-gray-100 border rounded">Ctrl + /</kbd> to toggle
      </div>
    </div>
  );
};

export default KeyboardShortcuts;