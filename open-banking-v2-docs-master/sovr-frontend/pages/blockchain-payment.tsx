import { useState, useEffect } from 'react';
import Head from 'next/head';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useSOVRExchange } from '../hooks/useSOVRExchange';
import { achSmartContract, ISO20022Message } from '../services/achSmartContract';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

function BlockchainPaymentForm() {
  const stripe = useStripe();
  const elements = useElements();
  const exchange = useSOVRExchange();
  
  // Form state
  const [sovrAmount, setSovrAmount] = useState(100);
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [routingNumber, setRoutingNumber] = useState('');
  
  // Processing states
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentResult, setPaymentResult] = useState<any>(null);
  
  // Blockchain states
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [userRegistered, setUserRegistered] = useState(false);
  const [achBalance, setAchBalance] = useState('0');
  
  // Payment method selection
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'blockchain'>('stripe');

  const conversion = exchange.convertSOVRToUSD(sovrAmount);

  // Connect wallet
  const connectWallet = async () => {
    try {
      const address = await achSmartContract.connectWallet();
      setWalletAddress(address);
      setWalletConnected(true);
      
      // Check if user is registered
      const registered = await achSmartContract.isUserRegistered(address);
      setUserRegistered(registered);
      
      // Get ACH token balance
      const balance = await achSmartContract.getBalance(address);
      setAchBalance(balance);
      
    } catch (error) {
      setError(`Failed to connect wallet: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  // Register user for ACH processing
  const registerForACH = async () => {
    try {
      setIsProcessing(true);
      await achSmartContract.registerUser(accountNumber, routingNumber);
      setUserRegistered(true);
      setError(null);
    } catch (error) {
      setError(`Registration failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Stripe payment
  const handleStripePayment = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!stripe || !elements) return;
    
    setIsProcessing(true);
    setError(null);

    try {
      // Create payment intent
      const response = await fetch('/api/create-live-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sovrAmount,
          customerEmail,
          customerName,
          description: `SOVR Blockchain Payment - ${sovrAmount} SOVR`
        }),
      });

      const { paymentIntent, conversion: conversionData, error: apiError } = await response.json();
      if (apiError) throw new Error(apiError);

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

      if (confirmError) throw new Error(confirmError.message);

      if (confirmedPaymentIntent.status === 'succeeded') {
        // Send ISO 20022 message to blockchain
        if (walletConnected && conversion) {
          const iso20022Message = achSmartContract.createISO20022Message(
            sovrAmount,
            conversion.usdAmount,
            customerEmail,
            'STRIPE_INTEGRATION'
          );
          
          try {
            await achSmartContract.sendISO20022Message(iso20022Message);
          } catch (blockchainError) {
            console.warn('Blockchain ISO message failed:', blockchainError);
            // Continue with payment success even if blockchain fails
          }
        }

        setPaymentComplete(true);
        setPaymentResult({
          paymentIntentId: confirmedPaymentIntent.id,
          ...conversionData,
          paymentMethod: 'stripe',
          blockchainIntegrated: walletConnected
        });
      }

    } catch (error) {
      setError(error instanceof Error ? error.message : 'Payment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle blockchain payment
  const handleBlockchainPayment = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!walletConnected) {
      setError('Please connect your wallet first');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      if (!conversion) throw new Error('Invalid conversion amount');

      // Initiate POS purchase on blockchain
      const txHash = await achSmartContract.initiatePOSPurchase(
        conversion.usdAmount.toString(),
        'SOVR_BLOCKCHAIN_PAY'
      );

      // Create and send ISO 20022 message
      const iso20022Message = achSmartContract.createISO20022Message(
        sovrAmount,
        conversion.usdAmount,
        customerEmail,
        'BLOCKCHAIN_DIRECT'
      );

      await achSmartContract.sendISO20022Message(iso20022Message);

      setPaymentComplete(true);
      setPaymentResult({
        transactionHash: txHash,
        sovrAmount: conversion.sovrAmount,
        usdAmount: conversion.usdAmount,
        exchangeRate: conversion.rate,
        transactionId: conversion.transactionId,
        paymentMethod: 'blockchain',
        iso20022MessageId: iso20022Message.messageId
      });

    } catch (error) {
      setError(error instanceof Error ? error.message : 'Blockchain payment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  if (paymentComplete) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', backgroundColor: '#0f172a', color: 'white', minHeight: '100vh' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', backgroundColor: '#1e293b', padding: '40px', borderRadius: '12px', border: '2px solid #10b981' }}>
          <div style={{ fontSize: '24px', marginBottom: '20px', fontWeight: 'bold', color: '#10b981' }}>
            PAYMENT SUCCESSFUL
          </div>
          <h1 style={{ color: '#10b981', marginBottom: '20px' }}>
            {paymentResult?.paymentMethod === 'stripe' ? 'Stripe + Blockchain' : 'Pure Blockchain'} Payment Complete!
          </h1>
          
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
              
              {paymentResult?.paymentIntentId && (
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ color: '#94a3b8', fontSize: '14px' }}>Stripe Payment ID</div>
                  <div style={{ color: '#f8fafc', fontFamily: 'monospace', fontSize: '12px' }}>
                    {paymentResult.paymentIntentId}
                  </div>
                </div>
              )}
              
              {paymentResult?.transactionHash && (
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ color: '#94a3b8', fontSize: '14px' }}>Blockchain Transaction</div>
                  <div style={{ color: '#f8fafc', fontFamily: 'monospace', fontSize: '12px' }}>
                    {paymentResult.transactionHash}
                  </div>
                </div>
              )}
              
              {paymentResult?.iso20022MessageId && (
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ color: '#94a3b8', fontSize: '14px' }}>ISO 20022 Message ID</div>
                  <div style={{ color: '#f8fafc', fontFamily: 'monospace', fontSize: '12px' }}>
                    {paymentResult.iso20022MessageId}
                  </div>
                </div>
              )}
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
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '10px', color: '#fde047' }}>
          SOVR Blockchain Payments
        </h1>
        <p style={{ textAlign: 'center', marginBottom: '30px', color: '#94a3b8' }}>
          Stripe + ACH Smart Contract Integration with ISO 20022 Messaging
        </p>

        {/* Wallet Connection */}
        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', marginBottom: '30px', border: '1px solid #3b82f6' }}>
          <h3 style={{ color: '#f8fafc', marginBottom: '15px' }}>Blockchain Integration</h3>
          {!walletConnected ? (
            <button
              onClick={connectWallet}
              style={{
                backgroundColor: '#3b82f6',
                color: 'white',
                padding: '12px 24px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Connect Wallet
            </button>
          ) : (
            <div>
              <div style={{ color: '#10b981', marginBottom: '10px' }}>
                Wallet Connected: {walletAddress.substring(0, 10)}...
              </div>
              <div style={{ color: '#94a3b8', fontSize: '14px' }}>
                ACH Balance: {achBalance} ACHCR | 
                Status: {userRegistered ? ' Registered for ACH' : ' Not registered'}
              </div>
            </div>
          )}
        </div>

        {/* ACH Registration */}
        {walletConnected && !userRegistered && (
          <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', marginBottom: '30px', border: '1px solid #fbbf24' }}>
            <h3 style={{ color: '#f8fafc', marginBottom: '15px' }}>Register for ACH Processing</h3>
            <input
              type="text"
              placeholder="Account Number"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                marginBottom: '15px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: 'white'
              }}
            />
            <input
              type="text"
              placeholder="Routing Number"
              value={routingNumber}
              onChange={(e) => setRoutingNumber(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                marginBottom: '15px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: 'white'
              }}
            />
            <button
              onClick={registerForACH}
              disabled={isProcessing}
              style={{
                backgroundColor: '#fbbf24',
                color: '#0f172a',
                padding: '12px 24px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              {isProcessing ? 'Registering...' : 'Register for ACH'}
            </button>
          </div>
        )}

        {/* Payment Method Selection */}
        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', marginBottom: '30px' }}>
          <h3 style={{ color: '#f8fafc', marginBottom: '15px' }}>Payment Method</h3>
          <div style={{ display: 'flex', gap: '20px' }}>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="radio"
                value="stripe"
                checked={paymentMethod === 'stripe'}
                onChange={() => setPaymentMethod('stripe')}
                style={{ marginRight: '8px' }}
              />
              Stripe + Blockchain (Card Payment)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="radio"
                value="blockchain"
                checked={paymentMethod === 'blockchain'}
                onChange={() => setPaymentMethod('blockchain')}
                disabled={!walletConnected || !userRegistered}
                style={{ marginRight: '8px' }}
              />
              Pure Blockchain (ACH Direct)
            </label>
          </div>
        </div>

        {/* Exchange Rate Display */}
        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', marginBottom: '30px', border: '1px solid #3b82f6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#f8fafc' }}>Current Exchange Rate</span>
            <span style={{ color: '#3b82f6', fontWeight: 'bold' }}>
              1 SOVR = ${exchange.currentRate.toFixed(2)} USD
            </span>
          </div>
        </div>

        {/* Payment Form */}
        <form 
          onSubmit={paymentMethod === 'stripe' ? handleStripePayment : handleBlockchainPayment} 
          style={{ backgroundColor: '#1e293b', padding: '30px', borderRadius: '12px', border: '1px solid #334155' }}
        >
          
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

          {/* Card Element for Stripe */}
          {paymentMethod === 'stripe' && (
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
                        '::placeholder': { color: '#94a3b8' },
                      },
                    },
                  }}
                />
              </div>
            </div>
          )}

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
            disabled={!stripe || isProcessing || sovrAmount <= 0 || (paymentMethod === 'blockchain' && (!walletConnected || !userRegistered))}
            style={{
              width: '100%',
              padding: '15px',
              backgroundColor: isProcessing ? '#6b7280' : (paymentMethod === 'stripe' ? '#fde047' : '#3b82f6'),
              color: paymentMethod === 'stripe' ? '#0f172a' : 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: isProcessing ? 'not-allowed' : 'pointer'
            }}
          >
            {isProcessing 
              ? `Processing ${paymentMethod === 'stripe' ? 'Stripe' : 'Blockchain'} Payment...` 
              : `Pay $${conversion?.usdAmount.toFixed(2) || '0.00'} via ${paymentMethod === 'stripe' ? 'Stripe + Blockchain' : 'Pure Blockchain'}`
            }
          </button>

          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#94a3b8' }}>
            {paymentMethod === 'stripe' 
              ? 'Secured by Stripe • ISO 20022 blockchain messaging included'
              : 'Direct blockchain transaction • Full ACH processing on-chain'
            }
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BlockchainPayment() {
  return (
    <>
      <Head>
        <title>SOVR Blockchain Payments - ACH Smart Contract Integration</title>
        <meta name="description" content="Process SOVR payments with blockchain ACH and ISO 20022 messaging" />
      </Head>
      
      <Elements stripe={stripePromise}>
        <BlockchainPaymentForm />
      </Elements>
    </>
  );
}
