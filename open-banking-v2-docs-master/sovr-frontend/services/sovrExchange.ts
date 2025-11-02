/**
 * SOVR Internal Exchange Logic
 * 
 * This service handles SOVR-to-USD conversions using internal logic
 * rather than external APIs. SOVR is the internal unit of measure
 * denominated in USD.
 */

interface ExchangeConfig {
  baseRate: number;
  volatilityRange: number;
  updateInterval: number;
}

interface ExchangeResult {
  sovrAmount: number;
  usdAmount: number;
  rate: number;
  timestamp: number;
  transactionId: string;
}

class SOVRExchangeService {
  private config: ExchangeConfig;
  private currentRate: number;
  private lastUpdate: number;
  
  constructor() {
    this.config = {
      baseRate: parseFloat(process.env.NEXT_PUBLIC_SOVR_USD_RATE || '50.00'),
      volatilityRange: 0.05, // 5% volatility simulation
      updateInterval: 30000 // 30 seconds
    };
    
    this.currentRate = this.config.baseRate;
    this.lastUpdate = Date.now();
    
    // Initialize rate updates
    this.startRateUpdates();
  }

  /**
   * Convert SOVR to USD using internal exchange logic
   */
  public convertSOVRToUSD(sovrAmount: number): ExchangeResult {
    this.updateRateIfNeeded();
    
    const usdAmount = sovrAmount * this.currentRate;
    
    return {
      sovrAmount,
      usdAmount: Math.round(usdAmount * 100) / 100, // Round to 2 decimal places
      rate: this.currentRate,
      timestamp: Date.now(),
      transactionId: this.generateTransactionId()
    };
  }

  /**
   * Convert USD to SOVR using internal exchange logic
   */
  public convertUSDToSOVR(usdAmount: number): ExchangeResult {
    this.updateRateIfNeeded();
    
    const sovrAmount = usdAmount / this.currentRate;
    
    return {
      sovrAmount: Math.round(sovrAmount * 1000000) / 1000000, // Round to 6 decimal places
      usdAmount,
      rate: this.currentRate,
      timestamp: Date.now(),
      transactionId: this.generateTransactionId()
    };
  }

  /**
   * Get current exchange rate
   */
  public getCurrentRate(): number {
    this.updateRateIfNeeded();
    return this.currentRate;
  }

  /**
   * Get exchange rate history (simulated)
   */
  public getRateHistory(hours = 24): Array<{timestamp: number, rate: number}> {
    const history = [];
    const now = Date.now();
    const interval = 3600000; // 1 hour

    for (let i = hours; i >= 0; i--) {
      const timestamp = now - (i * interval);
      const variation = (Math.random() - 0.5) * this.config.volatilityRange;
      const rate = this.config.baseRate * (1 + variation);
      
      history.push({
        timestamp,
        rate: Math.round(rate * 100) / 100
      });
    }

    return history;
  }

  /**
   * Update rate with simulated market movements
   */
  private updateRateIfNeeded(): void {
    const now = Date.now();
    
    if (now - this.lastUpdate > this.config.updateInterval) {
      // Simulate minor market movements
      const variation = (Math.random() - 0.5) * (this.config.volatilityRange * 0.1);
      this.currentRate = this.config.baseRate * (1 + variation);
      this.lastUpdate = now;
      
      // Ensure rate stays within reasonable bounds
      const minRate = this.config.baseRate * 0.8;
      const maxRate = this.config.baseRate * 1.2;
      this.currentRate = Math.max(minRate, Math.min(maxRate, this.currentRate));
      this.currentRate = Math.round(this.currentRate * 100) / 100;
    }
  }

  /**
   * Start automatic rate updates
   */
  private startRateUpdates(): void {
    if (typeof window !== 'undefined') {
      setInterval(() => {
        this.updateRateIfNeeded();
      }, this.config.updateInterval);
    }
  }

  /**
   * Generate unique transaction ID
   */
  private generateTransactionId(): string {
    return `sovr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Validate SOVR amount
   */
  public validateSOVRAmount(amount: number): { valid: boolean; error?: string } {
    if (typeof amount !== 'number' || isNaN(amount)) {
      return { valid: false, error: 'Amount must be a valid number' };
    }

    if (amount <= 0) {
      return { valid: false, error: 'Amount must be greater than zero' };
    }

    if (amount > 1000000) { // 1M SOVR limit
      return { valid: false, error: 'Amount exceeds maximum limit of 1,000,000 SOVR' };
    }

    return { valid: true };
  }

  /**
   * Calculate transaction fees (if applicable)
   */
  public calculateFees(amount: number): { fee: number; total: number } {
    // For now, no fees - but structure is ready
    const fee = 0;
    return {
      fee,
      total: amount + fee
    };
  }
}

// Export singleton instance
export const sovrExchange = new SOVRExchangeService();

// Export types
export type { ExchangeResult, ExchangeConfig };

// Utility functions
export const formatCurrency = (amount: number, currency: 'USD' | 'SOVR' = 'USD'): string => {
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  } else {
    return `${amount.toFixed(6)} SOVR`;
  }
};

export const formatRate = (rate: number): string => {
  return `1 SOVR = ${formatCurrency(rate, 'USD')}`;
};
