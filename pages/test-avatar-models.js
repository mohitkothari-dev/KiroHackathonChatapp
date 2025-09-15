/**
 * Avatar Model Test Page
 * Tests loading of different avatar models to debug issues
 */

import Head from 'next/head';
import dynamic from 'next/dynamic';

// Dynamically import ModelTester to avoid SSR issues
const ModelTester = dynamic(() => import('../components/3d/models/ModelTester'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-center text-white">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p>Loading Model Tester...</p>
      </div>
    </div>
  )
});

export default function TestAvatarModels() {
  return (
    <>
      <Head>
        <title>Avatar Model Test - R3F AI Chatbot</title>
        <meta name="description" content="Test page for avatar model loading" />
      </Head>
      
      <ModelTester />
    </>
  );
}