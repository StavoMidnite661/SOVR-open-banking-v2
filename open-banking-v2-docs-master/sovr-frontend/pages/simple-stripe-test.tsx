import { useState, useEffect } from 'react';

export default function SimpleStripeTest() {
  const [status, setStatus] = useState('Loading...');
  const [details, setDetails] = useState<any>({});

  useEffect(() => {
    const testStripe = async () => {
      try {
        // Check if environment variable exists
        const stripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
        if (!stripeKey) {
          setStatus('ERROR: Missing Stripe publishable key');
          return;
        }

        setDetails(prev => ({
          ...prev,
          keyLength: stripeKey.length,
          keyPrefix: stripeKey.substring(0, 15)
        }));

        // Test loading Stripe script directly
        const script = document.createElement('script');
        script.src = 'https://js.stripe.com/v3/';
        script.async = true;
        
        script.onload = () => {
          console.log('Stripe.js script loaded successfully');
          
          // Test initializing Stripe
          try {
            // @ts-ignore
            if (window.Stripe) {
              // @ts-ignore
              const stripe = window.Stripe(stripeKey);
              if (stripe) {
                setStatus('SUCCESS: Stripe loaded and initialized');
                setDetails(prev => ({ ...prev, stripeObject: 'Created' }));
              } else {
                setStatus('ERROR: Failed to initialize Stripe object');
              }
            } else {
              setStatus('ERROR: Stripe not found on window');
            }
          } catch (error) {
            setStatus(`ERROR: Failed to initialize Stripe - ${error}`);
          }
        };

        script.onerror = (error) => {
          console.error('Failed to load Stripe script:', error);
          setStatus('ERROR: Failed to load Stripe.js script from CDN');
        };

        document.head.appendChild(script);

      } catch (error) {
        setStatus(`ERROR: ${error instanceof Error ? error.message : 'Unknown error'}`);
        console.error('Stripe test error:', error);
      }
    };

    testStripe();
  }, []);

  return (
    <div style={{ padding: '40px', backgroundColor: '#1a1a2e', color: 'white', minHeight: '100vh' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#00ff88' }}>
          Simple Stripe.js Loading Test
        </h1>
        
        <div style={{ backgroundColor: '#16213e', padding: '30px', borderRadius: '12px', marginBottom: '30px' }}>
          <h2 style={{ color: '#ffffff', marginBottom: '20px' }}>Test Status</h2>
          <div style={{ 
            fontSize: '18px', 
            fontWeight: 'bold',
            color: status.includes('SUCCESS') ? '#00ff88' : status.includes('ERROR') ? '#ff4757' : '#ffa502'
          }}>
            {status}
          </div>
        </div>

        <div style={{ backgroundColor: '#16213e', padding: '30px', borderRadius: '12px', marginBottom: '30px' }}>
          <h2 style={{ color: '#ffffff', marginBottom: '20px' }}>Details</h2>
          <div style={{ fontFamily: 'monospace', fontSize: '14px' }}>
            {details.keyLength && (
              <div style={{ marginBottom: '10px' }}>
                <span style={{ color: '#74b9ff' }}>Key Length:</span> {details.keyLength}
              </div>
            )}
            {details.keyPrefix && (
              <div style={{ marginBottom: '10px' }}>
                <span style={{ color: '#74b9ff' }}>Key Prefix:</span> {details.keyPrefix}...
              </div>
            )}
            {details.stripeObject && (
              <div style={{ marginBottom: '10px' }}>
                <span style={{ color: '#74b9ff' }}>Stripe Object:</span> {details.stripeObject}
              </div>
            )}
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <button
            onClick={() => window.location.reload()}
            style={{
              backgroundColor: '#5f27cd',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              marginRight: '10px'
            }}
          >
            Retry Test
          </button>
          <button
            onClick={() => window.location.href = '/live-payment'}
            style={{
              backgroundColor: '#00ff88',
              color: '#1a1a2e',
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Back to Live Payment
          </button>
        </div>
      </div>
    </div>
  );
}
