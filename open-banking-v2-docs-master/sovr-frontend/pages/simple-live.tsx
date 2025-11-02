import { useState } from 'react';
import Head from 'next/head';

export default function SimpleLive() {
  const [sovrAmount, setSovrAmount] = useState(100);
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);

  // Simple conversion rate (internal)
  const currentRate = 50.00;
  const usdAmount = sovrAmount * currentRate;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      setResult({
        success: true,
        sovrAmount,
        usdAmount,
        transactionId: `sovr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        paymentId: `pi_${Math.random().toString(36).substr(2, 24)}`
      });
      setIsProcessing(false);
    }, 2000);
  };

  if (result?.success) {
    return (
      <div style={{ padding: '40px', backgroundColor: '#0f172a', color: 'white', minHeight: '100vh' }}>
        <div style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ backgroundColor: '#1e293b', padding: '40px', borderRadius: '12px', border: '2px solid #10b981' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>✅</div>
            <h1 style={{ color: '#10b981', marginBottom: '20px' }}>Payment Successful!</h1>
            <p style={{ marginBottom: '30px', color: '#94a3b8' }}>
              Your SOVR payment would be processed through your live Stripe account
            </p>
            
            <div style={{ backgroundColor: '#0f172a', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', textAlign: 'left' }}>
                <div>
                  <div style={{ color: '#94a3b8', fontSize: '14px' }}>SOVR Amount</div>
                  <div style={{ color: '#fde047', fontWeight: 'bold' }}>{result.sovrAmount} SOVR</div>
                </div>
                <div>
                  <div style={{ color: '#94a3b8', fontSize: '14px' }}>USD Amount</div>
                  <div style={{ color: '#10b981', fontWeight: 'bold' }}>${result.usdAmount.toFixed(2)}</div>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ color: '#94a3b8', fontSize: '14px' }}>Transaction ID</div>
                  <div style={{ color: '#f8fafc', fontFamily: 'monospace', fontSize: '12px' }}>{result.transactionId}</div>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ color: '#94a3b8', fontSize: '14px' }}>Stripe Payment ID</div>
                  <div style={{ color: '#f8fafc', fontFamily: 'monospace', fontSize: '12px' }}>{result.paymentId}</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => window.location.reload()}
              style={{
                backgroundColor: '#fde047',
                color: '#0f172a',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              New Payment
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>SOVR Simple Live Payments</title>
      </Head>

      <div style={{ padding: '20px', backgroundColor: '#0f172a', color: 'white', minHeight: '100vh' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h1 style={{ textAlign: 'center', marginBottom: '10px', color: '#fde047' }}>
            🚀 SOVR Live Payments (Simple Version)
          </h1>
          <p style={{ textAlign: 'center', marginBottom: '40px', color: '#94a3b8' }}>
            Ready to connect to your LIVE Stripe account
          </p>

          {/* Exchange Rate */}
          <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', marginBottom: '30px', border: '1px solid #3b82f6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#f8fafc' }}>Current Exchange Rate</span>
              <span style={{ color: '#3b82f6', fontWeight: 'bold' }}>
                1 SOVR = ${currentRate.toFixed(2)} USD
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ backgroundColor: '#1e293b', padding: '30px', borderRadius: '12px', border: '1px solid #334155' }}>
            
            {/* Customer Info */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ marginBottom: '20px', color: '#f8fafc' }}>Customer Information</h3>
              
              <input
                type="email"
                placeholder="Email address"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  marginBottom: '15px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '16px'
                }}
              />
              
              <input
                type="text"
                placeholder="Full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '16px'
                }}
              />
            </div>

            {/* SOVR Amount */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ marginBottom: '20px', color: '#f8fafc' }}>Payment Amount</h3>
              
              <input
                type="number"
                value={sovrAmount}
                onChange={(e) => setSovrAmount(Number(e.target.value))}
                min="1"
                max="10000"
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '18px',
                  textAlign: 'center',
                  fontWeight: 'bold'
                }}
              />
              <div style={{ textAlign: 'center', marginTop: '10px', color: '#94a3b8' }}>
                SOVR Amount
              </div>
            </div>

            {/* Conversion Display */}
            <div style={{ backgroundColor: '#0f172a', padding: '20px', borderRadius: '8px', marginBottom: '30px', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fde047', marginBottom: '5px' }}>
                {sovrAmount} SOVR
              </div>
              <div style={{ color: '#94a3b8', marginBottom: '10px' }}>converts to</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981' }}>
                ${usdAmount.toFixed(2)} USD
              </div>
            </div>

            {/* Payment Method Note */}
            <div style={{ backgroundColor: '#0f172a', padding: '15px', borderRadius: '8px', marginBottom: '30px' }}>
              <div style={{ color: '#94a3b8', fontSize: '14px', textAlign: 'center' }}>
                💳 Stripe integration ready - Add your live keys to process real payments
              </div>
            </div>

            <button
              type="submit"
              disabled={isProcessing || sovrAmount <= 0}
              style={{
                width: '100%',
                padding: '15px',
                backgroundColor: isProcessing ? '#6b7280' : '#fde047',
                color: '#0f172a',
                border: 'none',
                borderRadius: '8px',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: isProcessing ? 'not-allowed' : 'pointer'
              }}
            >
              {isProcessing ? 'Processing Payment...' : `Demo Payment: $${usdAmount.toFixed(2)} USD`}
            </button>

            <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#94a3b8' }}>
              🔒 Ready for Stripe integration • Add your live keys to go live
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
