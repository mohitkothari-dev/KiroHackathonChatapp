import Head from 'next/head';
import MainLayout from '../components/layout/MainLayout';

export default function Home() {
  return (
    <>
      <Head>
        <title>R3F AI Chatbot</title>
        <meta name="description" content="Interactive 3D AI Chatbot with immersive conversation experience" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      
      <MainLayout>
        {/* Any additional content can go here */}
      </MainLayout>
    </>
  );
}