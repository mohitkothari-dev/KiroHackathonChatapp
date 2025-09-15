/**
 * Configuration Check API Endpoint
 * Provides a diagnostic page for checking API configuration
 */

import { validateAllApiKeys } from '../../lib/validation';
import { config } from '../../lib/config';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const validation = validateAllApiKeys();
    
    // Create a safe config object without sensitive data
    const safeConfig = {
      gemini: {
        hasApiKey: !!config.gemini.apiKey,
        apiKeyLength: config.gemini.apiKey?.length || 0,
        apiKeyPrefix: config.gemini.apiKey?.substring(0, 4) || 'none',
        model: config.gemini.model,
        maxTokens: config.gemini.maxTokens,
      },
      elevenlabs: {
        hasApiKey: !!config.elevenlabs.apiKey,
        apiKeyLength: config.elevenlabs.apiKey?.length || 0,
        hasVoiceId: !!config.elevenlabs.voiceId,
        voiceId: config.elevenlabs.voiceId,
        baseUrl: config.elevenlabs.baseUrl,
      },
      app: config.app,
    };

    // Generate HTML response for easy viewing
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Configuration Check - AI Chatbot</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { border-bottom: 2px solid #e5e5e5; padding-bottom: 20px; margin-bottom: 30px; }
        .status { padding: 15px; border-radius: 6px; margin: 15px 0; }
        .status.success { background: #d4edda; border: 1px solid #c3e6cb; color: #155724; }
        .status.error { background: #f8d7da; border: 1px solid #f5c6cb; color: #721c24; }
        .status.warning { background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; }
        .config-section { margin: 20px 0; padding: 20px; background: #f8f9fa; border-radius: 6px; }
        .config-item { margin: 10px 0; padding: 10px; background: white; border-radius: 4px; border-left: 4px solid #007bff; }
        .error-item { border-left-color: #dc3545; }
        .success-item { border-left-color: #28a745; }
        pre { background: #f1f1f1; padding: 15px; border-radius: 4px; overflow-x: auto; }
        .timestamp { color: #666; font-size: 0.9em; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔧 Configuration Check</h1>
            <p class="timestamp">Generated at: ${new Date().toISOString()}</p>
        </div>

        <div class="status ${validation.isValid ? 'success' : 'error'}">
            <h2>${validation.isValid ? '✅ Configuration Valid' : '❌ Configuration Issues Found'}</h2>
            <p>${validation.summary}</p>
        </div>

        ${validation.errors.length > 0 ? `
        <div class="config-section">
            <h3>❌ Errors Found</h3>
            ${validation.errors.map(error => `
                <div class="config-item error-item">
                    <strong>${error.service}:</strong> ${error.error}
                    <br><small>Code: ${error.code}</small>
                </div>
            `).join('')}
        </div>
        ` : ''}

        <div class="config-section">
            <h3>🔑 API Key Status</h3>
            
            <div class="config-item ${validation.results.gemini.isValid ? 'success-item' : 'error-item'}">
                <strong>Google Gemini API:</strong> ${validation.results.gemini.isValid ? '✅ Valid' : '❌ ' + validation.results.gemini.error}
                <br><small>Key Length: ${safeConfig.gemini.apiKeyLength} characters</small>
                <br><small>Key Prefix: ${safeConfig.gemini.apiKeyPrefix}...</small>
            </div>

            <div class="config-item ${validation.results.elevenlabs.isValid ? 'success-item' : 'error-item'}">
                <strong>ElevenLabs API:</strong> ${validation.results.elevenlabs.isValid ? '✅ Valid' : '❌ ' + validation.results.elevenlabs.error}
                <br><small>Key Length: ${safeConfig.elevenlabs.apiKeyLength} characters</small>
            </div>

            <div class="config-item ${validation.results.voiceId.isValid ? 'success-item' : 'error-item'}">
                <strong>Voice ID:</strong> ${validation.results.voiceId.isValid ? '✅ Valid' : '❌ ' + validation.results.voiceId.error}
                <br><small>Voice ID: ${safeConfig.elevenlabs.voiceId || 'Not set'}</small>
            </div>
        </div>

        <div class="config-section">
            <h3>⚙️ Configuration Details</h3>
            <pre>${JSON.stringify(safeConfig, null, 2)}</pre>
        </div>

        <div class="config-section">
            <h3>🛠️ Environment Variables</h3>
            <div class="config-item">
                <strong>NEXT_PUBLIC_GEMINI_API_KEY:</strong> ${config.gemini.apiKey ? '✅ Set' : '❌ Missing'}
            </div>
            <div class="config-item">
                <strong>NEXT_PUBLIC_ELEVENLABS_API_KEY:</strong> ${config.elevenlabs.apiKey ? '✅ Set' : '❌ Missing'}
            </div>
            <div class="config-item">
                <strong>NEXT_PUBLIC_ELEVENLABS_VOICE_ID:</strong> ${config.elevenlabs.voiceId ? '✅ Set' : '❌ Missing'}
            </div>
            <div class="config-item">
                <strong>NODE_ENV:</strong> ${process.env.NODE_ENV || 'not set'}
            </div>
        </div>

        ${!validation.isValid ? `
        <div class="config-section">
            <h3>🔧 How to Fix</h3>
            <ol>
                <li>Create a <code>.env.local</code> file in your project root</li>
                <li>Copy the contents from <code>.env.local.example</code></li>
                <li>Replace the placeholder values with your actual API keys</li>
                <li>Restart your development server</li>
                <li>Refresh this page to check again</li>
            </ol>
        </div>
        ` : ''}
    </div>
</body>
</html>
    `;

    res.setHeader('Content-Type', 'text/html');
    res.status(200).send(html);
  } catch (error) {
    console.error('Config check error:', error);
    res.status(500).json({ 
      error: 'Internal server error', 
      message: error.message 
    });
  }
}