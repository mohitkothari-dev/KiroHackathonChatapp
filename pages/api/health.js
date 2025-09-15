/**
 * Health Check API Endpoint
 * Simple endpoint to verify the server is working
 */

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    res.status(200).json({ 
      status: 'ok',
      timestamp: new Date().toISOString(),
      message: 'Server is running'
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({ 
      error: 'Internal server error', 
      message: error.message 
    });
  }
}