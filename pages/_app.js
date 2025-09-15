import '../styles/globals.css'
import Head from 'next/head'
import ErrorBoundary from '../components/layout/ErrorBoundary'

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <ErrorBoundary>
        <Component {...pageProps} />
      </ErrorBoundary>
    </>
  )
}