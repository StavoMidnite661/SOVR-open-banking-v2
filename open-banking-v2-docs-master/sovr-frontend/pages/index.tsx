import Head from 'next/head';
import Link from 'next/link';
import BankSelection from '../components/BankSelection';

export default function Home() {
  return (
    <>
      <Head>
        <title>SOVR - Payment System</title>
        <meta name="description" content="SOVR payment system with Stripe integration and Open Banking" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      
      <main>
        <div style={{ padding: '20px', backgroundColor: '#0f172a', color: 'white', minHeight: '100vh' }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '40px', color: '#fde047', fontSize: '32px' }}>SOVR Payment System</h1>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '40px' }}>
              
              {/* Stripe Live Payments */}
              <Link href="/live-payment" style={{ textDecoration: 'none' }}>
                <div style={{ 
                  backgroundColor: '#1e293b', 
                  padding: '30px', 
                  borderRadius: '12px', 
                  border: '2px solid #10b981',
                  cursor: 'pointer',
                  transition: 'transform 0.2s'
                }}>
                  <h2 style={{ color: '#10b981', marginBottom: '15px', fontSize: '24px' }}>STRIPE LIVE PAYMENTS</h2>
                  <p style={{ color: '#94a3b8', marginBottom: '20px' }}>Process real SOVR payments through your live Stripe account</p>
                  <div style={{ color: '#fde047', fontWeight: 'bold' }}>LIVE MONEY PROCESSING</div>
                  <div style={{ color: '#94a3b8', fontSize: '14px', marginTop: '10px' }}>Credit cards • Real transactions • Your Stripe account</div>
                </div>
              </Link>
              
              {/* Exchange Demo */}
              <Link href="/demo" style={{ textDecoration: 'none' }}>
                <div style={{ 
                  backgroundColor: '#1e293b', 
                  padding: '30px', 
                  borderRadius: '12px', 
                  border: '2px solid #3b82f6',
                  cursor: 'pointer'
                }}>
                  <h2 style={{ color: '#3b82f6', marginBottom: '15px', fontSize: '24px' }}>SOVR EXCHANGE DEMO</h2>
                  <p style={{ color: '#94a3b8', marginBottom: '20px' }}>Test SOVR to USD conversion rates</p>
                  <div style={{ color: '#fde047', fontWeight: 'bold' }}>RATE: 1 SOVR = $0.80 USD</div>
                  <div style={{ color: '#94a3b8', fontSize: '14px', marginTop: '10px' }}>Real-time conversion • No payments</div>
                </div>
              </Link>
              
            </div>
            
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <h2 style={{ color: '#f8fafc', marginBottom: '20px' }}>Or Connect Your Bank Account</h2>
              <p style={{ color: '#94a3b8', marginBottom: '30px' }}>Open Banking integration (requires certificates)</p>
            </div>
            
            <BankSelection />
          </div>
        </div>
      </main>
    </>
  );
}
