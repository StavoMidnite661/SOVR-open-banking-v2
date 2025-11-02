import { NextApiRequest, NextApiResponse } from 'next';
import { liveStripeClient } from '../../services/liveStripeClient';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { sovrAmount, customerEmail, customerName, description } = req.body;

    // Validate input
    if (!sovrAmount || sovrAmount <= 0) {
      return res.status(400).json({ error: 'Invalid SOVR amount' });
    }

    if (sovrAmount > 10000) {
      return res.status(400).json({ error: 'Maximum SOVR amount is 10,000' });
    }

    // Create live payment with your Stripe account
    const payment = await liveStripeClient.createLivePayment({
      sovrAmount,
      customerEmail,
      customerName,
      description: description || `SOVR Payment - ${sovrAmount} SOVR`,
      metadata: {
        source: 'SOVR_OPEN_BANKING',
        timestamp: new Date().toISOString()
      }
    });

    if (!payment.success) {
      return res.status(500).json({ error: payment.error });
    }

    // Return payment details for frontend
    res.status(200).json({
      success: true,
      paymentIntent: {
        id: payment.paymentIntentId,
        client_secret: payment.clientSecret,
        status: payment.status
      },
      conversion: {
        sovrAmount: payment.sovrAmount,
        usdAmount: payment.usdAmount,
        exchangeRate: payment.exchangeRate,
        transactionId: payment.transactionId
      }
    });

  } catch (error) {
    console.error('Live payment API error:', error);
    res.status(500).json({ 
      error: 'Payment creation failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
