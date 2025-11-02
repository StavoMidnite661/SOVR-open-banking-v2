import Head from 'next/head';
import ExchangeDemo from '../components/ExchangeDemo';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function Demo() {
  return (
    <>
      <Head>
        <title>SOVR Exchange Demo - Live Internal Conversion</title>
        <meta name="description" content="Live demonstration of SOVR internal exchange logic with real-time conversion capabilities." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      
      <div className="min-h-screen bg-gradient-to-br from-sovr-dark via-slate-900 to-sovr-dark">
        {/* Navigation */}
        <nav className="p-6">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-sovr-text-secondary hover:text-sovr-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Bank Selection
          </Link>
        </nav>

        {/* Demo Content */}
        <main>
          <ExchangeDemo />
        </main>
        
        {/* Footer */}
        <footer className="mt-12 pb-6 text-center text-sovr-text-secondary text-sm">
          <p>SOVR Open Banking V2 - Internal Exchange Logic Demo</p>
          <p className="mt-1">No external APIs • Bank-grade security • Real-time conversion</p>
        </footer>
      </div>
    </>
  );
}
