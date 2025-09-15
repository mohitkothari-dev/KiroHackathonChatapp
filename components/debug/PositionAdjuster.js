/**
 * Position Adjuster Component
 * Allows real-time adjustment of avatar position for fine-tuning
 */

'use client';

import React, { useState } from 'react';

const PositionAdjuster = ({ onPositionChange, initialPosition = [-1.5, -1.2, -2.5] }) => {
  const [position, setPosition] = useState(initialPosition);
  const [scale, setScale] = useState([1.5, 1.5, 1.5]);
  const [rotation, setRotation] = useState([0, Math.PI / 6, 0]);

  const handlePositionChange = (axis, value) => {
    const newPosition = [...position];
    newPosition[axis] = parseFloat(value);
    setPosition(newPosition);
    onPositionChange({ position: newPosition, scale, rotation });
  };

  const handleScaleChange = (value) => {
    const newScale = [value, value, value];
    setScale(newScale);
    onPositionChange({ position, scale: newScale, rotation });
  };

  const handleRotationChange = (value) => {
    const newRotation = [0, parseFloat(value), 0];
    setRotation(newRotation);
    onPositionChange({ position, scale, rotation: newRotation });
  };

  const copyToClipboard = () => {
    const config = `
Avatar Configuration:
position={[${position.map(p => p.toFixed(2)).join(', ')}]}
scale={[${scale.map(s => s.toFixed(2)).join(', ')}]}
rotation={[${rotation.map(r => r.toFixed(2)).join(', ')}]}
    `.trim();
    
    navigator.clipboard.writeText(config);
    alert('Configuration copied to clipboard!');
  };

  return (
    <div className="fixed top-4 right-4 z-50 bg-white p-4 rounded-lg shadow-lg max-w-xs">
      <h3 className="text-lg font-bold mb-3">Avatar Position Adjuster</h3>
      
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1">Position X</label>
          <input
            type="range"
            min="-5"
            max="5"
            step="0.1"
            value={position[0]}
            onChange={(e) => handlePositionChange(0, e.target.value)}
            className="w-full"
          />
          <span className="text-xs text-gray-600">{position[0].toFixed(2)}</span>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Position Y</label>
          <input
            type="range"
            min="-3"
            max="2"
            step="0.1"
            value={position[1]}
            onChange={(e) => handlePositionChange(1, e.target.value)}
            className="w-full"
          />
          <span className="text-xs text-gray-600">{position[1].toFixed(2)}</span>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Position Z</label>
          <input
            type="range"
            min="-5"
            max="2"
            step="0.1"
            value={position[2]}
            onChange={(e) => handlePositionChange(2, e.target.value)}
            className="w-full"
          />
          <span className="text-xs text-gray-600">{position[2].toFixed(2)}</span>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Scale</label>
          <input
            type="range"
            min="0.5"
            max="3"
            step="0.1"
            value={scale[0]}
            onChange={(e) => handleScaleChange(parseFloat(e.target.value))}
            className="w-full"
          />
          <span className="text-xs text-gray-600">{scale[0].toFixed(2)}</span>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Rotation Y</label>
          <input
            type="range"
            min="-3.14"
            max="3.14"
            step="0.1"
            value={rotation[1]}
            onChange={(e) => handleRotationChange(e.target.value)}
            className="w-full"
          />
          <span className="text-xs text-gray-600">{(rotation[1] * 180 / Math.PI).toFixed(0)}°</span>
        </div>

        <button
          onClick={copyToClipboard}
          className="w-full bg-blue-500 text-white px-3 py-2 rounded text-sm hover:bg-blue-600"
        >
          Copy Config
        </button>
      </div>
    </div>
  );
};

export default PositionAdjuster;