import { useRouter } from 'next/router';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { 
  ShieldCheckIcon, 
  CheckCircleIcon,
  ArrowLeftIcon,
  BanknotesIcon,
  CreditCardIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import { Zap } from 'lucide-react';
import { useSOVRExchange } from '../hooks/useSOVRExchange';

const BANK_INFO: Record<string, { name: string; color: string; icon: string }> = {
  boa: { name: 'Bank of America', color: 'bg-red-600', icon: 'BOA' },
  chase: { name: 'Chase Bank', color: 'bg-blue-600', icon: 'CHASE' },
  wells: { name: 'Wells Fargo', color: 'bg-red-700', icon: 'WF' },
  citi: { name: 'Citibank', color: 'bg-blue-700', icon: 'CITI' },
  usbank: { name: 'U.S. Bank', color: 'bg-blue-800', icon: 'USB' },
  pnc: { name: 'PNC Bank', color: 'bg-orange-600', icon: 'PNC' },
  valleystrong: { name: 'Valley Strong Credit Union', color: 'bg-green-600', icon: 'VSCU' }
};

const PERMISSIONS = [
  {
    icon: BanknotesIcon,
    title: 'Account Balance',
    description: 'View your current account balance and available funds',
    required: true
  },
  {
    icon: DocumentTextIcon,
    title: 'Transaction History',
    description: 'Access your recent transaction history for payment processing',
    required: true
  },
  {
    icon: CreditCardIcon,
    title: 'Payment Initiation',
    description: 'Initiate secure payments from your account using SOVR',
    required: true
  }
];

export default function Consent() {
  const router = useRouter();
  const { bank } = router.query;
  const exchange = useSOVRExchange();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [sovrAmount, setSovrAmount] = useState(100);
  
  const bankInfo = bank ? BANK_INFO[bank as string] : null;
  const [conversion, setConversion] = useState<any>(null);
  
  useEffect(() => {
    if (sovrAmount > 0) {
      const result = exchange.convertSOVRToUSD(sovrAmount);
      setConversion(result);
    }
  }, [sovrAmount, exchange.currentRate]);

  useEffect(() => {
    if (!bank || !bankInfo) {
      router.push('/');
    }
  }, [bank, bankInfo, router]);

  const handleConsent = async () => {
    setIsProcessing(true);
    
    // Simulate OAuth consent flow
    setTimeout(() => {
      router.push(`/payment?bank=${bank}&consented=true`);
    }, 2000);
  };

  const handleBack = () => {
    router.push('/');
  };

  if (!bankInfo) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <Head>
        <title>SOVR - Consent for {bankInfo.name}</title>
        <meta name="description" content={`Grant consent for secure Open Banking connection with ${bankInfo.name}`} />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-sovr-dark via-slate-900 to-sovr-dark">
        {/* Header */}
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
              <div className="w-12 h-px bg-sovr-accent"></div>
              <div className="flex items-center justify-center w-8 h-8 bg-sovr-accent rounded-full">
                <span className="text-sovr-dark font-medium text-sm">2</span>
              </div>
              <div className="w-12 h-px bg-sovr-dark-border"></div>
              <div className="flex items-center justify-center w-8 h-8 bg-sovr-dark-border rounded-full">
                <span className="text-sovr-text-secondary font-medium text-sm">3</span>
              </div>
            </div>
            <p className="text-sovr-text-secondary">Step 2 of 3: Grant Consent</p>
          </motion.div>

          {/* Bank Connection Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-sovr-dark-card rounded-2xl p-8 border border-sovr-dark-border mb-6"
          >
            <div className="text-center mb-8">
              <div className={`w-20 h-20 ${bankInfo.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <span className="text-white font-bold text-xl">{bankInfo.icon}</span>
              </div>
              <h2 className="text-2xl font-bold text-sovr-text-primary mb-2">
                Connect to {bankInfo.name}
              </h2>
              <p className="text-sovr-text-secondary">
                Grant SOVR secure access to your bank account for seamless payments
              </p>
            </div>

            {/* SOVR Exchange Demo */}
            <div className="bg-sovr-dark rounded-xl p-6 mb-8">
              <h3 className="text-lg font-semibold text-sovr-text-primary mb-4">
                SOVR Exchange Preview
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sovr-text-secondary text-sm mb-2">
                    SOVR Amount
                  </label>
                  <input
                    type="number"
                    value={sovrAmount}
                    onChange={(e) => setSovrAmount(Number(e.target.value))}
                    className="w-full bg-sovr-dark-card border border-sovr-dark-border rounded-lg px-4 py-3 text-sovr-text-primary"
                  />
                </div>
                <div>
                  <label className="block text-sovr-text-secondary text-sm mb-2">
                    USD Equivalent
                  </label>
                  <div className="w-full bg-sovr-dark-card border border-sovr-dark-border rounded-lg px-4 py-3 text-sovr-success font-medium">
                    ${conversion?.usdAmount.toFixed(2) || '0.00'}
                  </div>
                </div>
              </div>
              <div className="text-xs text-sovr-text-secondary mt-2">
                Current Rate: 1 SOVR = ${exchange.currentRate.toFixed(2)} USD
              </div>
            </div>

            {/* Permissions */}
            <div className="space-y-4 mb-8">
              <h3 className="text-lg font-semibold text-sovr-text-primary">
                Requested Permissions
              </h3>
              {PERMISSIONS.map((permission, index) => (
                <div key={index} className="flex items-start space-x-4 p-4 bg-sovr-dark rounded-lg">
                  <permission.icon className="w-6 h-6 text-sovr-accent flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h4 className="font-medium text-sovr-text-primary mb-1">
                      {permission.title}
                    </h4>
                    <p className="text-sm text-sovr-text-secondary">
                      {permission.description}
                    </p>
                  </div>
                  <CheckCircleIcon className="w-5 h-5 text-sovr-success flex-shrink-0" />
                </div>
              ))}
            </div>

            {/* Security Notice */}
            <div className="bg-sovr-secondary/10 border border-sovr-secondary/20 rounded-lg p-4 mb-8">
              <div className="flex items-start space-x-3">
                <ShieldCheckIcon className="w-6 h-6 text-sovr-secondary flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-medium text-sovr-text-primary mb-1">
                    Your Security is Guaranteed
                  </h4>
                  <p className="text-sm text-sovr-text-secondary">
                    This connection uses FAPI 2.0 bank-grade security. Your login credentials 
                    are never shared with SOVR - authentication happens directly with {bankInfo.name}.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={handleBack}
                className="py-3 px-6 border border-sovr-dark-border rounded-lg text-sovr-text-secondary hover:text-sovr-text-primary hover:border-sovr-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConsent}
                disabled={isProcessing}
                className="py-3 px-6 bg-sovr-accent hover:bg-sovr-accent/90 text-sovr-dark font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : 'Grant Consent'}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}
