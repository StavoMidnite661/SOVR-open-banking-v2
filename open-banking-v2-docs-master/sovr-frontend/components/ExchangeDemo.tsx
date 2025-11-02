'use client';

import React, { useState } from 'react';
import { useSOVRExchange, useRealTimeExchange } from '../hooks/useSOVRExchange';
import { motion } from 'framer-motion';
import { ArrowRightLeft, TrendingUp, Clock, Shield } from 'lucide-react';

export default function ExchangeDemo() {
  const exchange = useSOVRExchange();
  const [sovrAmount, setSovrAmount] = useState<number>(100);
  const [usdAmount, setUsdAmount] = useState<number>(5000);
  
  // Real-time exchange for display
  const sovrToUsdExchange = useRealTimeExchange(sovrAmount, 'SOVR');
  const usdToSovrExchange = useRealTimeExchange(usdAmount, 'USD');

  const handleSOVRConversion = () => {
    const result = exchange.convertSOVRToUSD(sovrAmount);
    if (result) {
      console.log('SOVR to USD Conversion:', result);
    }
  };

  const handleUSDConversion = () => {
    const result = exchange.convertUSDToSOVR(usdAmount);
    if (result) {
      console.log('USD to SOVR Conversion:', result);
    }
  };

  const rateHistory = exchange.getRateHistory(6); // Last 6 hours

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-sovr-text-primary mb-2">
          SOVR Exchange Demo - LIVE
        </h1>
        <p className="text-sovr-text-secondary">
          Internal exchange logic in action - No external APIs required!
        </p>
      </motion.div>

      {/* Live Rate Display */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-sovr-dark-card rounded-2xl p-6 border border-sovr-dark-border"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-sovr-text-primary flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-sovr-accent" />
            Live Exchange Rate
          </h2>
          <div className="flex items-center gap-2 text-sovr-text-secondary text-sm">
            <Clock className="w-4 h-4" />
            Updates every 30s
          </div>
        </div>
        
        <div className="text-center">
          <div className="text-4xl font-bold text-sovr-accent mb-2">
            1 SOVR = ${exchange.currentRate.toFixed(2)} USD
          </div>
          <div className="text-sovr-text-secondary">
            Last updated: {new Date(exchange.lastUpdate).toLocaleTimeString()}
          </div>
          {exchange.isLoading && (
            <div className="mt-2 text-sovr-secondary">Updating rate...</div>
          )}
          {exchange.error && (
            <div className="mt-2 text-red-500">Error: {exchange.error}</div>
          )}
        </div>
      </motion.div>

      {/* Conversion Interface */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* SOVR to USD */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-sovr-dark-card rounded-2xl p-6 border border-sovr-dark-border"
        >
          <h3 className="text-lg font-semibold text-sovr-text-primary mb-4">
            SOVR → USD Conversion
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sovr-text-secondary text-sm mb-2">
                SOVR Amount
              </label>
              <input
                type="number"
                value={sovrAmount}
                onChange={(e) => setSovrAmount(Number(e.target.value))}
                className="w-full bg-sovr-dark border border-sovr-dark-border rounded-lg px-4 py-3 text-sovr-text-primary focus:outline-none focus:ring-2 focus:ring-sovr-accent"
                placeholder="Enter SOVR amount"
              />
            </div>
            
            <div className="flex items-center justify-center">
              <ArrowRightLeft className="w-6 h-6 text-sovr-accent" />
            </div>
            
            <div className="bg-sovr-dark rounded-lg p-4">
              <div className="text-sovr-text-secondary text-sm mb-1">
                Converted Amount
              </div>
              <div className="text-2xl font-bold text-sovr-success">
                {sovrToUsdExchange.result ? 
                  `$${sovrToUsdExchange.result.usdAmount.toFixed(2)}` : 
                  '$0.00'
                }
              </div>
              {sovrToUsdExchange.result && (
                <div className="text-xs text-sovr-text-secondary mt-1">
                  Transaction ID: {sovrToUsdExchange.result.transactionId}
                </div>
              )}
            </div>
            
            <button
              onClick={handleSOVRConversion}
              className="w-full bg-sovr-accent hover:bg-sovr-accent/90 text-sovr-dark font-medium py-3 rounded-lg transition-colors"
            >
              Convert SOVR to USD
            </button>
          </div>
        </motion.div>

        {/* USD to SOVR */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-sovr-dark-card rounded-2xl p-6 border border-sovr-dark-border"
        >
          <h3 className="text-lg font-semibold text-sovr-text-primary mb-4">
            USD → SOVR Conversion
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sovr-text-secondary text-sm mb-2">
                USD Amount
              </label>
              <input
                type="number"
                value={usdAmount}
                onChange={(e) => setUsdAmount(Number(e.target.value))}
                className="w-full bg-sovr-dark border border-sovr-dark-border rounded-lg px-4 py-3 text-sovr-text-primary focus:outline-none focus:ring-2 focus:ring-sovr-accent"
                placeholder="Enter USD amount"
              />
            </div>
            
            <div className="flex items-center justify-center">
              <ArrowRightLeft className="w-6 h-6 text-sovr-accent" />
            </div>
            
            <div className="bg-sovr-dark rounded-lg p-4">
              <div className="text-sovr-text-secondary text-sm mb-1">
                Converted Amount
              </div>
              <div className="text-2xl font-bold text-sovr-success">
                {usdToSovrExchange.result ? 
                  `${usdToSovrExchange.result.sovrAmount.toFixed(6)} SOVR` : 
                  '0.000000 SOVR'
                }
              </div>
              {usdToSovrExchange.result && (
                <div className="text-xs text-sovr-text-secondary mt-1">
                  Transaction ID: {usdToSovrExchange.result.transactionId}
                </div>
              )}
            </div>
            
            <button
              onClick={handleUSDConversion}
              className="w-full bg-sovr-secondary hover:bg-sovr-secondary/90 text-white font-medium py-3 rounded-lg transition-colors"
            >
              Convert USD to SOVR
            </button>
          </div>
        </motion.div>
      </div>

      {/* Rate History Chart (Simplified) */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-sovr-dark-card rounded-2xl p-6 border border-sovr-dark-border"
      >
        <h3 className="text-lg font-semibold text-sovr-text-primary mb-4">
          Rate History (Last 6 Hours) - Simulated
        </h3>
        
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {rateHistory.map((point, index) => (
            <div key={index} className="text-center">
              <div className="text-xs text-sovr-text-secondary mb-1">
                {new Date(point.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </div>
              <div className="text-sm font-medium text-sovr-accent">
                ${point.rate.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Security Features */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-sovr-secondary/10 border border-sovr-secondary/20 rounded-2xl p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-6 h-6 text-sovr-secondary" />
          <h3 className="text-lg font-semibold text-sovr-text-primary">
            Internal Exchange Security
          </h3>
        </div>
        
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="font-medium text-sovr-text-primary mb-1">
              No External Dependencies
            </div>
            <div className="text-sovr-text-secondary">
              All conversions handled internally with no third-party API calls
            </div>
          </div>
          <div>
            <div className="font-medium text-sovr-text-primary mb-1">
              Real-time Rate Updates  
            </div>
            <div className="text-sovr-text-secondary">
              Automatic rate updates every 30 seconds with volatility simulation
            </div>
          </div>
          <div>
            <div className="font-medium text-sovr-text-primary mb-1">
              Transaction Validation
            </div>
            <div className="text-sovr-text-secondary">
              Built-in validation with unique transaction ID generation
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
