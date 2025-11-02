import { useRouter } from 'next/router';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { 
  CheckCircleIcon,
  ArrowLeftIcon,
  CurrencyDollarIcon,
  ArrowRightIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { Zap, TrendingUp } from 'lucide-react';
import { useSOVRExchange, useRealTimeExchange } from '../hooks/useSOVRExchange';

const BANK_INFO: Record<string, { name: string; color: string; icon: string }> = {
  boa: { name: 'Bank of America', color: 'bg-red-600', icon: 'BOA' },
  chase: { name: 'Chase Bank', color: 'bg-blue-600', icon: 'CHASE' },
  wells: { name: 'Wells Fargo', color: 'bg-red-700', icon: 'WF' },
  citi: { name: 'Citibank', color: 'bg-blue-700', icon: 'CITI' },
  usbank: { name: 'U.S. Bank', color: 'bg-blue-800', icon: 'USB' },
  pnc: { name: 'PNC Bank', color: 'bg-orange-600', icon: 'PNC' },
  valleystrong: { name: 'Valley Strong Credit Union', color: 'bg-green-600', icon: 'VSCU' }
};

export default function Payment() {
  const router = useRouter();
  const { bank, consented } = router.query;
  const exchange = useSOVRExchange();
  
  const [sovrAmount, setSovrAmount] = useState(250);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  
  const bankInfo = bank ? BANK_INFO[bank as string] : null;
  const conversion = useRealTimeExchange(sovrAmount, 'SOVR');

  useEffect(() => {
    if (!bank || !bankInfo || !consented) {
      router.push('/');
    }
  }, [bank, bankInfo, consented, router]);

  const handlePayment = async () => {
    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      const result = exchange.convertSOVRToUSD(sovrAmount);
      if (result) {
        setTransactionId(result.transactionId);
        setPaymentComplete(true);
      }
      setIsProcessing(false);
    }, 3000);
  };

  const handleNewPayment = () => {
    setPaymentComplete(false);
    setTransactionId('');
    setSovrAmount(250);
  };

  const handleBack = () => {
    router.push(`/consent?bank=${bank}`);
  };

  if (!bankInfo) {
    return <div>Loading...</div>;
  }

  if (paymentComplete) {
    return (
      <>
        <Head>
          <title>SOVR - Payment Complete</title>
        </Head>

        <div className="min-h-screen bg-gradient-to-br from-sovr-dark via-slate-900 to-sovr-dark">
          <header className="flex items-center justify-between p-6">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-sovr-accent rounded-lg">
                <Zap className="w-6 h-6 text-sovr-dark font-bold" />
              </div>
              <h1 className="text-2xl font-bold text-sovr-text-primary">SOVR</h1>
            </div>
          </header>

          <div className="max-w-2xl mx-auto px-6 pb-12">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-sovr-dark-card rounded-2xl p-8 border border-sovr-success/20 text-center"
            >
              <div className="w-20 h-20 bg-sovr-success rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircleIcon className="w-12 h-12 text-white" />
              </div>
              
              <h2 className="text-3xl font-bold text-sovr-success mb-4">
                Payment Successful!
              </h2>
              
              <p className="text-sovr-text-secondary mb-8">
                Your SOVR payment has been processed successfully via {bankInfo.name}
              </p>

              <div className="bg-sovr-dark rounded-xl p-6 mb-8">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-sovr-text-secondary mb-1">SOVR Amount</div>
                    <div className="text-sovr-accent font-medium">{sovrAmount} SOVR</div>
                  </div>
                  <div>
                    <div className="text-sovr-text-secondary mb-1">USD Amount</div>
                    <div className="text-sovr-success font-medium">
                      ${conversion.result?.usdAmount.toFixed(2) || '0.00'}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-sovr-text-secondary mb-1">Transaction ID</div>
                    <div className="text-sovr-text-primary font-mono text-xs bg-sovr-dark-border p-2 rounded">
                      {transactionId}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={handleNewPayment}
                  className="py-3 px-6 border border-sovr-accent text-sovr-accent rounded-lg hover:bg-sovr-accent hover:text-sovr-dark transition-colors"
                >
                  New Payment
                </button>
                <button
                  onClick={() => router.push('/')}
                  className="py-3 px-6 bg-sovr-accent text-sovr-dark rounded-lg hover:bg-sovr-accent/90 transition-colors"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>SOVR - Payment via {bankInfo.name}</title>
        <meta name="description" content={`Complete your SOVR payment via ${bankInfo.name} with real-time exchange`} />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-sovr-dark via-slate-900 to-sovr-dark">
        <header className="flex items-center justify-between p-6">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-sovr-accent rounded-lg">
              <Zap className="w-6 h-6 text-sovr-dark font-bold" />
            </div>
            <h1 className="text-2xl font-bold text-sovr-text-primary">SOVR</h1>
          </div>
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-sovr-text-secondary hover:text-sovr-accent transition-colors"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Back
          </button>
        </header>

        <div className="max-w-2xl mx-auto px-6 pb-12">
          {/* Progress Indicator */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="flex items-center justify-center w-8 h-8 bg-sovr-success rounded-full">
                <CheckCircleIcon className="w-5 h-5 text-white" />
              </div>
              <div className="w-12 h-px bg-sovr-success"></div>
              <div className="flex items-center justify-center w-8 h-8 bg-sovr-success rounded-full">
                <CheckCircleIcon className="w-5 h-5 text-white" />
              </div>
              <div className="w-12 h-px bg-sovr-accent"></div>
              <div className="flex items-center justify-center w-8 h-8 bg-sovr-accent rounded-full">
                <span className="text-sovr-dark font-medium text-sm">3</span>
              </div>
            </div>
            <p className="text-sovr-text-secondary">Step 3 of 3: Complete Payment</p>
          </motion.div>

          {/* Payment Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-sovr-dark-card rounded-2xl p-8 border border-sovr-dark-border mb-6"
          >
            <div className="text-center mb-8">
              <div className={`w-16 h-16 ${bankInfo.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <span className="text-white font-bold text-lg">{bankInfo.icon}</span>
              </div>
              <h2 className="text-2xl font-bold text-sovr-text-primary mb-2">
                SOVR Payment via {bankInfo.name}
              </h2>
              <p className="text-sovr-text-secondary">
                Complete your secure payment using SOVR's internal exchange
              </p>
            </div>

            {/* Current Exchange Rate */}
            <div className="bg-sovr-secondary/10 border border-sovr-secondary/20 rounded-xl p-4 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-sovr-secondary" />
                  <span className="text-sovr-text-primary font-medium">Current Rate</span>
                </div>
                <div className="text-sovr-secondary font-medium">
                  1 SOVR = ${exchange.currentRate.toFixed(2)} USD
                </div>
              </div>
            </div>

            {/* Payment Amount */}
            <div className="space-y-6 mb-8">
              <div>
                <label className="block text-sovr-text-secondary text-sm mb-3">
                  Payment Amount (SOVR)
                </label>
                <input
                  type="number"
                  value={sovrAmount}
                  onChange={(e) => setSovrAmount(Number(e.target.value))}
                  className="w-full bg-sovr-dark border border-sovr-dark-border rounded-xl py-4 px-6 text-sovr-text-primary text-2xl font-bold text-center focus:outline-none focus:ring-2 focus:ring-sovr-accent"
                  disabled={isProcessing}
                />
              </div>

              {/* Conversion Display */}
              <div className="flex items-center justify-center gap-4 py-4">
                <div className="text-center">
                  <div className="text-sovr-accent text-2xl font-bold">
                    {sovrAmount} SOVR
                  </div>
                  <div className="text-sovr-text-secondary text-sm">From SOVR</div>
                </div>
                
                <div className="flex items-center justify-center w-12 h-12 bg-sovr-accent rounded-full">
                  <ArrowRightIcon className="w-6 h-6 text-sovr-dark" />
                </div>
                
                <div className="text-center">
                  <div className="text-sovr-success text-2xl font-bold">
                    ${conversion.result?.usdAmount.toFixed(2) || '0.00'}
                  </div>
                  <div className="text-sovr-text-secondary text-sm">To {bankInfo.name}</div>
                </div>
              </div>

              {/* Transaction Preview */}
              <div className="bg-sovr-dark rounded-xl p-4">
                <h4 className="text-sovr-text-primary font-medium mb-3">Transaction Preview</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-sovr-text-secondary">SOVR Amount:</span>
                    <span className="text-sovr-accent">{sovrAmount} SOVR</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sovr-text-secondary">Exchange Rate:</span>
                    <span className="text-sovr-text-primary">${exchange.currentRate.toFixed(2)} per SOVR</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sovr-text-secondary">Transaction Fee:</span>
                    <span className="text-sovr-success">$0.00</span>
                  </div>
                  <div className="border-t border-sovr-dark-border pt-2 mt-2">
                    <div className="flex justify-between font-medium">
                      <span className="text-sovr-text-primary">Total USD:</span>
                      <span className="text-sovr-success">${conversion.result?.usdAmount.toFixed(2) || '0.00'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Button */}
            <button
              onClick={handlePayment}
              disabled={isProcessing || sovrAmount <= 0}
              className="w-full py-4 bg-sovr-accent hover:bg-sovr-accent/90 text-sovr-dark font-bold text-lg rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <SparklesIcon className="w-5 h-5 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <CurrencyDollarIcon className="w-5 h-5" />
                  Complete SOVR Payment
                </>
              )}
            </button>

            {isProcessing && (
              <div className="mt-4 text-center">
                <div className="text-sovr-text-secondary text-sm">
                  Securely processing your payment via {bankInfo.name}...
                </div>
                <div className="mt-2 w-full bg-sovr-dark-border rounded-full h-2">
                  <div className="bg-sovr-accent h-2 rounded-full animate-pulse" style={{ width: '70%' }}></div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </>
  );
}
