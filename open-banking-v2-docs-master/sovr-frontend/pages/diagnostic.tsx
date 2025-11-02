import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { useSOVRExchange } from '../hooks/useSOVRExchange';

export default function Diagnostic() {
  const [diagnostics, setDiagnostics] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const exchange = useSOVRExchange();

  useEffect(() => {
    const runDiagnostics = async () => {
      const results: any = {
        timestamp: new Date().toISOString(),
        environment: {},
        stripe: {},
        sovr: {},
        api: {}
      };

      // Environment Variables Check
      results.environment = {
        stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ? 'Present' : 'Missing',
        stripeKeyPrefix: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.substring(0, 15) || 'N/A',
        sovrUsdRate: process.env.NEXT_PUBLIC_SOVR_USD_RATE || 'Missing',
        nodeEnv: process.env.NODE_ENV || 'Not set'
      };

      // Stripe Loading Test
      try {
        if (process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
          const stripe = await loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
          results.stripe = {
            loaded: !!stripe,
            error: null
          };
        } else {
          results.stripe = {
            loaded: false,
            error: 'Missing publishable key'
          };
        }
      } catch (error) {
        results.stripe = {
          loaded: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }

      // SOVR Exchange Test
      try {
        const testConversion = exchange.convertSOVRToUSD(100);
        results.sovr = {
          working: !!testConversion,
          currentRate: exchange.currentRate,
          testConversion: testConversion ? {
            sovr: testConversion.sovrAmount,
            usd: testConversion.usdAmount,
            rate: testConversion.rate
          } : null,
          error: exchange.error
        };
      } catch (error) {
        results.sovr = {
          working: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }

      // API Test
      try {
        const apiResponse = await fetch('/api/create-live-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sovrAmount: 1,
            customerEmail: 'diagnostic@test.com',
            customerName: 'Diagnostic Test',
            description: 'Diagnostic API Test'
          })
        });
        
        const apiResult = await apiResponse.json();
        results.api = {
          working: apiResponse.ok,
          status: apiResponse.status,
          response: apiResult,
          error: null
        };
      } catch (error) {
        results.api = {
          working: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }

      setDiagnostics(results);
      setLoading(false);
    };

    runDiagnostics();
  }, [exchange]);

  if (loading) {
    return (
      <div style={{ padding: '40px', backgroundColor: '#0f172a', color: 'white', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ color: '#fde047' }}>Running Diagnostics...</h1>
          <div style={{ color: '#94a3b8', marginTop: '20px' }}>Please wait while we check all systems</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', backgroundColor: '#0f172a', color: 'white', minHeight: '100vh' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#fde047' }}>
          SOVR Live Payment Diagnostic Report
        </h1>
        
        <div style={{ marginBottom: '20px', textAlign: 'center', color: '#94a3b8' }}>
          Generated: {diagnostics.timestamp}
        </div>

        {/* Environment Variables */}
        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
          <h2 style={{ color: '#f8fafc', marginBottom: '15px' }}>Environment Variables</h2>
          <div style={{ fontFamily: 'monospace', fontSize: '14px' }}>
            <div style={{ marginBottom: '8px' }}>
              <span style={{ color: '#94a3b8' }}>Stripe Key:</span> 
              <span style={{ color: diagnostics.environment.stripePublishableKey === 'Present' ? '#10b981' : '#ef4444', marginLeft: '10px' }}>
                {diagnostics.environment.stripePublishableKey}
              </span>
              {diagnostics.environment.stripePublishableKey === 'Present' && (
                <span style={{ color: '#6b7280', marginLeft: '10px' }}>
                  ({diagnostics.environment.stripeKeyPrefix}...)
                </span>
              )}
            </div>
            <div style={{ marginBottom: '8px' }}>
              <span style={{ color: '#94a3b8' }}>SOVR USD Rate:</span> 
              <span style={{ color: '#fde047', marginLeft: '10px' }}>{diagnostics.environment.sovrUsdRate}</span>
            </div>
            <div>
              <span style={{ color: '#94a3b8' }}>Node Environment:</span> 
              <span style={{ color: '#3b82f6', marginLeft: '10px' }}>{diagnostics.environment.nodeEnv}</span>
            </div>
          </div>
        </div>

        {/* Stripe Loading */}
        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
          <h2 style={{ color: '#f8fafc', marginBottom: '15px' }}>Stripe Integration</h2>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ color: diagnostics.stripe.loaded ? '#10b981' : '#ef4444', fontSize: '18px' }}>
              {diagnostics.stripe.loaded ? '✅' : '❌'}
            </span>
            <span style={{ marginLeft: '10px', color: '#f8fafc' }}>
              Stripe Library: {diagnostics.stripe.loaded ? 'Loaded Successfully' : 'Failed to Load'}
            </span>
          </div>
          {diagnostics.stripe.error && (
            <div style={{ color: '#ef4444', fontSize: '14px', marginTop: '10px' }}>
              Error: {diagnostics.stripe.error}
            </div>
          )}
        </div>

        {/* SOVR Exchange */}
        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
          <h2 style={{ color: '#f8fafc', marginBottom: '15px' }}>SOVR Exchange System</h2>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ color: diagnostics.sovr.working ? '#10b981' : '#ef4444', fontSize: '18px' }}>
              {diagnostics.sovr.working ? '✅' : '❌'}
            </span>
            <span style={{ marginLeft: '10px', color: '#f8fafc' }}>
              Exchange Service: {diagnostics.sovr.working ? 'Working' : 'Not Working'}
            </span>
          </div>
          {diagnostics.sovr.working && diagnostics.sovr.testConversion && (
            <div style={{ marginTop: '10px', fontSize: '14px' }}>
              <div style={{ color: '#94a3b8' }}>Test Conversion (100 SOVR):</div>
              <div style={{ color: '#fde047', fontFamily: 'monospace' }}>
                {diagnostics.sovr.testConversion.sovr} SOVR → ${diagnostics.sovr.testConversion.usd} USD 
                (Rate: {diagnostics.sovr.testConversion.rate})
              </div>
            </div>
          )}
          {diagnostics.sovr.error && (
            <div style={{ color: '#ef4444', fontSize: '14px', marginTop: '10px' }}>
              Error: {diagnostics.sovr.error}
            </div>
          )}
        </div>

        {/* API Test */}
        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
          <h2 style={{ color: '#f8fafc', marginBottom: '15px' }}>Live Payment API</h2>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ color: diagnostics.api.working ? '#10b981' : '#ef4444', fontSize: '18px' }}>
              {diagnostics.api.working ? '✅' : '❌'}
            </span>
            <span style={{ marginLeft: '10px', color: '#f8fafc' }}>
              API Status: {diagnostics.api.working ? `Working (${diagnostics.api.status})` : 'Failed'}
            </span>
          </div>
          {diagnostics.api.working && diagnostics.api.response && (
            <div style={{ marginTop: '10px', fontSize: '14px' }}>
              <div style={{ color: '#94a3b8' }}>Last API Response:</div>
              <div style={{ 
                backgroundColor: '#0f172a', 
                padding: '10px', 
                borderRadius: '4px', 
                fontFamily: 'monospace',
                fontSize: '12px',
                marginTop: '5px',
                color: '#10b981'
              }}>
                Payment Intent: {diagnostics.api.response.paymentIntent?.id || 'N/A'}
              </div>
            </div>
          )}
          {diagnostics.api.error && (
            <div style={{ color: '#ef4444', fontSize: '14px', marginTop: '10px' }}>
              Error: {diagnostics.api.error}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div style={{ textAlign: 'center', marginTop: '40px' }}>
          <button
            onClick={() => window.location.href = '/stripe-test'}
            style={{
              backgroundColor: '#3b82f6',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              marginRight: '10px',
              cursor: 'pointer'
            }}
          >
            Test Stripe API
          </button>
          <button
            onClick={() => window.location.href = '/live-payment'}
            style={{
              backgroundColor: '#10b981',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Go to Live Payment
          </button>
        </div>
      </div>
    </div>
  );
}
