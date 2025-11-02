/**
 * SOVR Live Stripe Integration
 * 
 * This connects to YOUR LIVE Stripe account for real payments
 * Using your existing Stripe approval and merchant account
 */

import Stripe from 'stripe';
import { sovrExchange } from './sovrExchange';

interface SOVRPaymentRequest {
  sovrAmount: number;
  customerEmail?: string;
  customerName?: string;
  description?: string;
  metadata?: Record<string, string>;
}

interface LivePaymentResult {
  success: boolean;
  paymentIntentId: string;
  clientSecret: string;
  usdAmount: number;
  sovrAmount: number;
  exchangeRate: number;
  transactionId: string;
  status: 'requires_payment_method' | 'requires_confirmation' | 'processing' | 'succeeded' | 'requires_action';
  error?: string;
}

class LiveStripeClient {
  private stripe: Stripe;
  
  constructor() {
    // Initialize with YOUR live Stripe secret key
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2025-08-27.basil',
      appInfo: {
        name: 'SOVR Pay',
        version: '1.0.0',
      },
    });
  }

  /**
   * Create LIVE payment with SOVR to USD conversion
   */
  public async createLivePayment(request: SOVRPaymentRequest): Promise<LivePaymentResult> {
    try {
      // Convert SOVR to USD using internal exchange
      const conversion = sovrExchange.convertSOVRToUSD(request.sovrAmount);
      
      if (!conversion) {
        throw new Error('Failed to convert SOVR amount');
      }

      // Create live Stripe Payment Intent
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: Math.round(conversion.usdAmount * 100), // Convert to cents
        currency: 'usd',
        description: request.description || `SOVR Payment: ${request.sovrAmount} SOVR → $${conversion.usdAmount}`,
        receipt_email: request.customerEmail,
        metadata: {
          sovr_amount: request.sovrAmount.toString(),
          sovr_rate: conversion.rate.toString(),
          sovr_transaction_id: conversion.transactionId,
          integration: 'SOVR_PAY_LIVE',
          ...request.metadata
        },
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return {
        success: true,
        paymentIntentId: paymentIntent.id,
        clientSecret: paymentIntent.client_secret!,
        usdAmount: conversion.usdAmount,
        sovrAmount: request.sovrAmount,
        exchangeRate: conversion.rate,
        transactionId: conversion.transactionId,
        status: paymentIntent.status as any
      };

    } catch (error) {
      console.error('Live Stripe payment creation failed:', error);
      return {
        success: false,
        paymentIntentId: '',
        clientSecret: '',
        usdAmount: 0,
        sovrAmount: request.sovrAmount,
        exchangeRate: 0,
        transactionId: '',
        status: 'requires_payment_method',
        error: error instanceof Error ? error.message : 'Payment creation failed'
      };
    }
  }

  /**
   * Confirm payment with live Stripe
   */
  public async confirmPayment(paymentIntentId: string, paymentMethodId: string): Promise<{
    success: boolean;
    status: string;
    error?: string;
  }> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.confirm(paymentIntentId, {
        payment_method: paymentMethodId,
        return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/payment-complete`,
      });

      return {
        success: paymentIntent.status === 'succeeded',
        status: paymentIntent.status,
      };
    } catch (error) {
      return {
        success: false,
        status: 'failed',
        error: error instanceof Error ? error.message : 'Payment confirmation failed'
      };
    }
  }

  /**
   * Get payment status
   */
  public async getPaymentStatus(paymentIntentId: string): Promise<{
    status: string;
    amount: number;
    sovrAmount: number;
    created: number;
  }> {
    const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
    
    return {
      status: paymentIntent.status,
      amount: paymentIntent.amount / 100, // Convert from cents
      sovrAmount: parseFloat(paymentIntent.metadata.sovr_amount || '0'),
      created: paymentIntent.created
    };
  }

  /**
   * Create live customer for repeat payments
   */
  public async createCustomer(email: string, name?: string): Promise<string> {
    const customer = await this.stripe.customers.create({
      email,
      name,
      metadata: {
        integration: 'SOVR_PAY_LIVE'
      }
    });

    return customer.id;
  }

  /**
   * List recent SOVR payments
   */
  public async getRecentSOVRPayments(limit = 10): Promise<Array<{
    id: string;
    amount: number;
    sovrAmount: number;
    status: string;
    created: number;
    description: string;
  }>> {
    const paymentIntents = await this.stripe.paymentIntents.list({
      limit,
      created: {
        gte: Math.floor(Date.now() / 1000) - (30 * 24 * 60 * 60) // Last 30 days
      }
    });

    return paymentIntents.data
      .filter(pi => pi.metadata.integration === 'SOVR_PAY_LIVE')
      .map(pi => ({
        id: pi.id,
        amount: pi.amount / 100,
        sovrAmount: parseFloat(pi.metadata.sovr_amount || '0'),
        status: pi.status,
        created: pi.created,
        description: pi.description || ''
      }));
  }

  /**
   * Create refund for SOVR payment
   */
  public async refundPayment(paymentIntentId: string, reason?: string): Promise<{
    success: boolean;
    refundId?: string;
    error?: string;
  }> {
    try {
      const refund = await this.stripe.refunds.create({
        payment_intent: paymentIntentId,
        reason: reason as any || 'requested_by_customer',
        metadata: {
          integration: 'SOVR_PAY_LIVE',
          refund_reason: reason || 'Customer requested'
        }
      });

      return {
        success: true,
        refundId: refund.id
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Refund failed'
      };
    }
  }
}

// Export singleton for live payments
export const liveStripeClient = new LiveStripeClient();

export type { SOVRPaymentRequest, LivePaymentResult };
