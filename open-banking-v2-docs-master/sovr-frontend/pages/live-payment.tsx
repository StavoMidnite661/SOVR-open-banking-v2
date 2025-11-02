import { useState } from 'react';
import Head from 'next/head';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useSOVRExchange } from '../hooks/useSOVRExchange';

// Initialize Stripe with your publishable key
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

// Add error handling for Stripe loading
if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
  console.error('Missing NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY environment variable');
} else {
  console.log('Stripe key found, length:', process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.length);
}

function LivePaymentForm() {
  const stripe = useStripe();
  const elements = useElements();
  const exchange = useSOVRExchange();
  
  const [sovrAmount, setSovrAmount] = useState(100);
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentResult, setPaymentResult] = useState<any>(null);

  // Real-time conversion
  const conversion = exchange.convertSOVRToUSD(sovrAmount);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Create payment intent with your live Stripe account
      const response = await fetch('/api/create-live-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sovrAmount,
          customerEmail,
          customerName,
          description: `SOVR Open Banking Payment - ${sovrAmount} SOVR`
        }),
      });

      const { paymentIntent, conversion: conversionData, error: apiError } = await response.json();

      if (apiError) {
        throw new Error(apiError);
      }

      // Confirm payment with Stripe
      const { error: confirmError, paymentIntent: confirmedPaymentIntent } = await stripe.confirmCardPayment(
        paymentIntent.client_secret,
        {
          payment_method: {
            card: elements.getElement(CardElement)!,
            billing_details: {
              name: customerName,
              email: customerEmail,
            },
          }
        }
      );

      if (confirmError) {
        throw new Error(confirmError.message);
      }

      if (confirmedPaymentIntent.status === 'succeeded') {
        setPaymentComplete(true);
        setPaymentResult({
          paymentIntentId: confirmedPaymentIntent.id,
          ...conversionData
        });
      }

    } catch (error) {
      setError(error instanceof Error ? error.message : 'Payment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  if (paymentComplete) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', backgroundColor: '#0f172a', color: 'white', minHeight: '100vh' }}>
        <div style={{ maxWidth: '500px', margin: '0 auto', backgroundColor: '#1e293b', padding: '40px', borderRadius: '12px', border: '2px solid #10b981' }}>
          <div style={{ fontSize: '24px', marginBottom: '20px', fontWeight: 'bold', color: '#10b981' }}>PAYMENT SUCCESSFUL</div>
          <h1 style={{ color: '#10b981', marginBottom: '20px' }}>Payment Successful!</h1>
          <p style={{ marginBottom: '30px', color: '#94a3b8' }}>
            Your SOVR payment has been processed through your live Stripe account
          </p>
          
          <div style={{ backgroundColor: '#0f172a', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', textAlign: 'left' }}>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '14px' }}>SOVR Amount</div>
                <div style={{ color: '#fde047', fontWeight: 'bold' }}>{paymentResult?.sovrAmount} SOVR</div>
              </div>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '14px' }}>USD Amount</div>
                <div style={{ color: '#10b981', fontWeight: 'bold' }}>${paymentResult?.usdAmount}</div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <div style={{ color: '#94a3b8', fontSize: '14px' }}>Payment ID</div>
                <div style={{ color: '#f8fafc', fontFamily: 'monospace', fontSize: '12px' }}>{paymentResult?.paymentIntentId}</div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <div style={{ color: '#94a3b8', fontSize: '14px' }}>SOVR Transaction ID</div>
                <div style={{ color: '#f8fafc', fontFamily: 'monospace', fontSize: '12px' }}>{paymentResult?.transactionId}</div>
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
    );
  }

  return (
    <div style={{ padding: '20px', backgroundColor: '#0f172a', color: 'white', minHeight: '100vh' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '10px', color: '#fde047' }}>
          SOVR Live Payments
        </h1>
        <p style={{ textAlign: 'center', marginBottom: '40px', color: '#94a3b8' }}>
          Connected to your LIVE Stripe account - Real money processing
        </p>

        {/* Current Exchange Rate */}
        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', marginBottom: '30px', border: '1px solid #3b82f6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#f8fafc' }}>Current Exchange Rate</span>
            <span style={{ color: '#3b82f6', fontWeight: 'bold' }}>
              1 SOVR = ${exchange.currentRate.toFixed(2)} USD
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ backgroundColor: '#1e293b', padding: '30px', borderRadius: '12px', border: '1px solid #334155' }}>
          
          {/* Customer Information */}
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
          {conversion && (
            <div style={{ backgroundColor: '#0f172a', padding: '20px', borderRadius: '8px', marginBottom: '30px', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fde047', marginBottom: '5px' }}>
                {sovrAmount} SOVR
              </div>
              <div style={{ color: '#94a3b8', marginBottom: '10px' }}>converts to</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981' }}>
                ${conversion.usdAmount.toFixed(2)} USD
              </div>
            </div>
          )}

          {/* Stripe Card Element */}
          <div style={{ marginBottom: '30px' }}>
            <h3 style={{ marginBottom: '20px', color: '#f8fafc' }}>Payment Method</h3>
            <div style={{ 
              backgroundColor: '#0f172a', 
              padding: '15px', 
              borderRadius: '8px', 
              border: '1px solid #334155' 
            }}>
              <CardElement
                options={{
                  style: {
                    base: {
                      fontSize: '16px',
                      color: '#f8fafc',
                      '::placeholder': {
                        color: '#94a3b8',
                      },
                    },
                  },
                }}
              />
            </div>
          </div>

          {error && (
            <div style={{ 
              backgroundColor: '#ef4444', 
              color: 'white', 
              padding: '15px', 
              borderRadius: '8px', 
              marginBottom: '20px' 
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!stripe || isProcessing || sovrAmount <= 0}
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
            {isProcessing ? 'Processing Payment...' : `Pay $${conversion?.usdAmount.toFixed(2) || '0.00'} USD`}
          </button>

          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#94a3b8' }}>
            Secured by Stripe • Live processing through your approved merchant account
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LivePayment() {
  return (
    <>
      <Head>
        <title>SOVR Live Payments - Connected to Your Stripe Account</title>
        <meta name="description" content="Process real SOVR payments through your live Stripe merchant account" />
      </Head>
      
      <Elements stripe={stripePromise}>
        <LivePaymentForm />
      </Elements>
    </>
  );
}
