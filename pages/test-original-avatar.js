/**
 * Test Original Avatar
 * Simple test to see if the reverted avatar component works
 */

import Head from 'next/head';
import dynamic from 'next/dynamic';

// Import the main layout to test the original setup
const MainLayout = dynamic(() => import('../components/layout/MainLayout'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-center text-white">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p>Loading Original Avatar...</p>
      </div>
    </div>
  )
});

export default function TestOriginalAvatar() {
  return (
    <>
      <Head>
        <title>Test Original Avatar - R3F AI Chatbot</title>
        <meta name="description" content="Test the original avatar setup" />
      </Head>
      
      <MainLayout>
        <div className="absolute top-4 right-4 z-50 bg-black/80 text-white p-4 rounded-lg">
          <h3 className="font-bold mb-2">Original Avatar Test</h3>
          <p className="text-sm text-gray-300">
            This should show the avatar as it was before we made changes.
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Check if avatar.glb loads in the 3D scene.
          </p>
        </div>
      </MainLayout>
    </>
  );
}