/**
 * Model Inspector Test Page
 * Detailed inspection of all avatar models
 */

import Head from 'next/head';
import dynamic from 'next/dynamic';

// Dynamically import ModelInspector to avoid SSR issues
const ModelInspector = dynamic(() => import('../components/3d/models/ModelInspector'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-center text-white">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p>Loading Model Inspector...</p>
      </div>
    </div>
  )
});

export default function TestModelInspector() {
  return (
    <>
      <Head>
        <title>Model Inspector - R3F AI Chatbot</title>
        <meta name="description" content="Inspect avatar model structure and animations" />
      </Head>
      
      <ModelInspector />
    </>
  );
}