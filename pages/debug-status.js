/**
 * Debug Status Page
 * Shows current system status and available test pages
 */

import Head from 'next/head';
import { useState, useEffect } from 'react';

export default function DebugStatus() {
  const [modelStatus, setModelStatus] = useState({});

  // Test model accessibility
  useEffect(() => {
    const testModels = async () => {
      const models = [
        '/models/avatars/avatar.glb',
        '/models/avatars/avatar_thinking.glb',
        '/models/avatars/avatar_talking.glb'
      ];

      const results = {};
      
      for (const model of models) {
        try {
          const response = await fetch(model, { method: 'HEAD' });
          results[model] = {
            accessible: response.ok,
            status: response.status,
            size: response.headers.get('content-length')
          };
        } catch (error) {
          results[model] = {
            accessible: false,
            error: error.message
          };
        }
      }
      
      setModelStatus(results);
    };

    testModels();
  }, []);

  const testPages = [
    {
      path: '/test-basic-avatar',
      name: 'Basic Avatar Test',
      description: 'Tests simplified avatar with only avatar.glb',
      priority: 'HIGH'
    },
    {
      path: '/test-model-inspector',
      name: 'Model Inspector',
      description: 'Analyzes GLB file structure and animations',
      priority: 'HIGH'
    },
    {
      path: '/test-simple-avatar',
      name: 'Simple Avatar State',
      description: 'Tests state management without 3D rendering',
      priority: 'MEDIUM'
    },
    {
      path: '/test-mixamo-avatar',
      name: 'Mixamo Avatar Test',
      description: 'Tests specialized Mixamo component',
      priority: 'MEDIUM'
    },
    {
      path: '/test-audio-conversation',
      name: 'Audio Conversation',
      description: 'Full system test with audio',
      priority: 'LOW'
    }
  ];

  return (
    <>
      <Head>
        <title>Debug Status - R3F AI Chatbot</title>
        <meta name="description" content="System debug and status page" />
      </Head>

      <div className="min-h-screen bg-gray-900 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-8">🔧 Debug Status</h1>

          {/* Model File Status */}
          <div className="bg-black/20 backdrop-blur-sm rounded-lg p-6 mb-6 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">📁 Model File Status</h2>
            <div className="space-y-3">
              {Object.entries(modelStatus).map(([model, status]) => (
                <div key={model} className="flex items-center justify-between p-3 bg-gray-800 rounded">
                  <div>
                    <div className="font-mono text-sm text-white">
                      {model.split('/').pop()}
                    </div>
                    <div className="text-xs text-gray-400">{model}</div>
                  </div>
                  <div className="text-right">
                    {status.accessible ? (
                      <div>
                        <div className="text-green-400 text-sm">✅ Accessible</div>
                        <div className="text-xs text-gray-400">
                          {status.size ? `${(status.size / 1024 / 1024).toFixed(2)} MB` : 'Size unknown'}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="text-red-400 text-sm">❌ Not Accessible</div>
                        <div className="text-xs text-gray-400">
                          {status.error || `Status: ${status.status}`}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Test Pages */}
          <div className="bg-black/20 backdrop-blur-sm rounded-lg p-6 mb-6 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">🧪 Test Pages</h2>
            <div className="space-y-3">
              {testPages.map((page, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-800 rounded hover:bg-gray-700 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <span className={`px-2 py-1 text-xs rounded ${
                        page.priority === 'HIGH' ? 'bg-red-600' :
                        page.priority === 'MEDIUM' ? 'bg-yellow-600' :
                        'bg-green-600'
                      }`}>
                        {page.priority}
                      </span>
                      <h3 className="text-white font-medium">{page.name}</h3>
                    </div>
                    <p className="text-gray-400 text-sm mt-1">{page.description}</p>
                  </div>
                  <a 
                    href={page.path}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded transition-colors ml-4"
                  >
                    Test
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Testing Order */}
          <div className="bg-black/20 backdrop-blur-sm rounded-lg p-6 mb-6 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">📋 Recommended Testing Order</h2>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
                <div>
                  <h3 className="text-white font-medium">Basic Avatar Test</h3>
                  <p className="text-gray-400 text-sm">Verify the simplified avatar loads and animates</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                <div>
                  <h3 className="text-white font-medium">Model Inspector</h3>
                  <p className="text-gray-400 text-sm">Check what's actually in your GLB files</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
                <div>
                  <h3 className="text-white font-medium">Simple Avatar State</h3>
                  <p className="text-gray-400 text-sm">Test state management without 3D complexity</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">4</div>
                <div>
                  <h3 className="text-white font-medium">Mixamo Avatar (if needed)</h3>
                  <p className="text-gray-400 text-sm">Test specialized component for animated models</p>
                </div>
              </div>
            </div>
          </div>

          {/* Current Issues */}
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-red-400 mb-4">⚠️ Current Issues</h2>
            <div className="space-y-2 text-red-200">
              <p>• Default avatar.glb not loading in main application</p>
              <p>• Mixamo models (avatar_thinking.glb, avatar_talking.glb) not displaying</p>
              <p>• Need to identify if issue is with model files or loading mechanism</p>
            </div>
            
            <div className="mt-4 p-3 bg-blue-900/30 rounded border border-blue-500/30">
              <p className="text-blue-200 text-sm">
                <strong>Next Step:</strong> Start with "Basic Avatar Test" to see if we can get the default model working again.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}