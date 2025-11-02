import { useState } from 'react';
import Head from 'next/head';
import { useSOVRExchange } from '../hooks/useSOVRExchange';

export default function StripeTest() {
  const exchange = useSOVRExchange();
  const [sovrAmount, setSovrAmount] = useState(125);
  const [customerEmail, setCustomerEmail] = useState('test@example.com');
  const [customerName, setCustomerName] = useState('Test Customer');
  const [response, setResponse] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const conversion = exchange.convertSOVRToUSD(sovrAmount);

  const testAPI = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/create-live-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sovrAmount,
          customerEmail,
          customerName,
          description: `SOVR API Test - ${sovrAmount} SOVR`
        }),
      });

      const result = await response.json();
      setResponse(result);
    } catch (error) {
      setResponse({ error: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>SOVR Stripe API Test</title>
      </Head>
      
      <div style={{ padding: '20px', backgroundColor: '#0f172a', color: 'white', minHeight: '100vh' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h1 style={{ textAlign: 'center', marginBottom: '40px', color: '#fde047' }}>
            SOVR Stripe API Test
          </h1>
          
          <div style={{ backgroundColor: '#1e293b', padding: '30px', borderRadius: '12px', border: '1px solid #334155' }}>
            
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', color: '#f8fafc' }}>
                SOVR Amount:
              </label>
              <input
                type="number"
                value={sovrAmount}
                onChange={(e) => setSovrAmount(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', color: '#f8fafc' }}>
                Customer Email:
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', color: '#f8fafc' }}>
                Customer Name:
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
            </div>

            {conversion && (
              <div style={{ 
                backgroundColor: '#0f172a', 
                padding: '20px', 
                borderRadius: '8px', 
                marginBottom: '20px',
                textAlign: 'center'
              }}>
                <div style={{ color: '#fde047', fontWeight: 'bold', marginBottom: '10px' }}>
                  {sovrAmount} SOVR = ${conversion.usdAmount.toFixed(2)} USD
                </div>
                <div style={{ color: '#94a3b8', fontSize: '14px' }}>
                  Rate: 1 SOVR = ${conversion.rate.toFixed(2)} USD
                </div>
              </div>
            )}

            <button
              onClick={testAPI}
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '15px',
                backgroundColor: isLoading ? '#6b7280' : '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: isLoading ? 'not-allowed' : 'pointer'
              }}
            >
              {isLoading ? 'Testing API...' : 'Test Stripe API (Create Payment Intent)'}
            </button>

            {response && (
              <div style={{ 
                marginTop: '20px', 
                backgroundColor: '#0f172a', 
                padding: '20px', 
                borderRadius: '8px',
                border: response.error ? '1px solid #ef4444' : '1px solid #10b981'
              }}>
                <h3 style={{ 
                  color: response.error ? '#ef4444' : '#10b981', 
                  marginBottom: '10px' 
                }}>
                  {response.error ? 'API Error:' : 'API Response:'}
                </h3>
                <pre style={{ 
                  color: '#f8fafc', 
                  fontSize: '12px', 
                  overflow: 'auto',
                  whiteSpace: 'pre-wrap'
                }}>
                  {JSON.stringify(response, null, 2)}
                </pre>
              </div>
            )}

            <div style={{ marginTop: '30px', textAlign: 'center' }}>
              <div style={{ color: '#94a3b8', fontSize: '14px' }}>
                This tests the Stripe API without the card form
              </div>
              <div style={{ color: '#94a3b8', fontSize: '14px', marginTop: '5px' }}>
                If successful, it proves your Stripe integration works
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
