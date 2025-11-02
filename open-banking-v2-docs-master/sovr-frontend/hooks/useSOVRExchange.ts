/**
 * React Hook for SOVR Internal Exchange
 * 
 * This hook provides access to SOVR exchange functionality
 * using internal conversion logic rather than external APIs.
 */

import { useState, useEffect, useCallback } from 'react';
import { sovrExchange, ExchangeResult, formatCurrency, formatRate } from '../services/sovrExchange';

interface ExchangeState {
  currentRate: number;
  isLoading: boolean;
  error: string | null;
  lastUpdate: number;
}

interface ExchangeHook extends ExchangeState {
  convertSOVRToUSD: (amount: number) => ExchangeResult | null;
  convertUSDToSOVR: (amount: number) => ExchangeResult | null;
  validateAmount: (amount: number) => { valid: boolean; error?: string };
  formatCurrency: (amount: number, currency?: 'USD' | 'SOVR') => string;
  formatRate: (rate: number) => string;
  refreshRate: () => void;
  getRateHistory: (hours?: number) => Array<{timestamp: number, rate: number}>;
}

export const useSOVRExchange = (): ExchangeHook => {
  const [state, setState] = useState<ExchangeState>({
    currentRate: parseFloat(process.env.NEXT_PUBLIC_SOVR_USD_RATE || '0.80'), // Get rate from environment
    isLoading: false,
    error: null,
    lastUpdate: Date.now()
  });

  // Update current rate
  const updateRate = useCallback(() => {
    try {
      setState(prev => ({
        ...prev,
        isLoading: true,
        error: null
      }));

      const rate = sovrExchange.getCurrentRate();
      
      setState(prev => ({
        ...prev,
        currentRate: rate,
        isLoading: false,
        lastUpdate: Date.now()
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to update rate'
      }));
    }
  }, []);

  // Auto-update rate every 30 seconds
  useEffect(() => {
    updateRate(); // Initial load
    
    const interval = setInterval(updateRate, 30000);
    return () => clearInterval(interval);
  }, [updateRate]);

  // Convert SOVR to USD
  const convertSOVRToUSD = useCallback((amount: number): ExchangeResult | null => {
    try {
      const validation = sovrExchange.validateSOVRAmount(amount);
      if (!validation.valid) {
        return null;
      }

      const result = sovrExchange.convertSOVRToUSD(amount);
      return result;
    } catch (error) {
      return null;
    }
  }, []);

  // Convert USD to SOVR
  const convertUSDToSOVR = useCallback((amount: number): ExchangeResult | null => {
    try {
      if (amount <= 0) {
        setState(prev => ({ ...prev, error: 'Amount must be greater than zero' }));
        return null;
      }

      const result = sovrExchange.convertUSDToSOVR(amount);
      setState(prev => ({ ...prev, error: null }));
      return result;
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Conversion failed'
      }));
      return null;
    }
  }, []);

  // Validate amount
  const validateAmount = useCallback((amount: number) => {
    return sovrExchange.validateSOVRAmount(amount);
  }, []);

  // Refresh rate manually
  const refreshRate = useCallback(() => {
    updateRate();
  }, [updateRate]);

  // Get rate history
  const getRateHistory = useCallback((hours = 24) => {
    return sovrExchange.getRateHistory(hours);
  }, []);

  return {
    ...state,
    convertSOVRToUSD,
    convertUSDToSOVR,
    validateAmount,
    formatCurrency,
    formatRate,
    refreshRate,
    getRateHistory
  };
};

// Utility hook for real-time exchange display
export const useRealTimeExchange = (amount: number, fromCurrency: 'USD' | 'SOVR' = 'SOVR') => {
  const exchange = useSOVRExchange();
  const [result, setResult] = useState<ExchangeResult | null>(null);

  useEffect(() => {
    if (amount > 0) {
      const exchangeResult = fromCurrency === 'SOVR' 
        ? exchange.convertSOVRToUSD(amount)
        : exchange.convertUSDToSOVR(amount);
      
      setResult(exchangeResult);
    } else {
      setResult(null);
    }
  }, [amount, fromCurrency, exchange.currentRate, exchange.convertSOVRToUSD, exchange.convertUSDToSOVR]);

  return {
    result,
    rate: exchange.currentRate,
    isLoading: exchange.isLoading,
    error: exchange.error,
    formatCurrency: exchange.formatCurrency
  };
};
