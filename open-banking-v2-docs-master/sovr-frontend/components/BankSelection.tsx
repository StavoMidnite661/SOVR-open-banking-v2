'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  MagnifyingGlassIcon, 
  ShieldCheckIcon,
  LockClosedIcon,
  DocumentTextIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { Zap } from 'lucide-react';

interface Bank {
  id: string;
  name: string;
  logo: string;
  backgroundColor: string;
  supported: boolean;
}

const SUPPORTED_BANKS: Bank[] = [
  {
    id: 'boa',
    name: 'Bank of America',
    logo: '/banks/boa-logo.svg',
    backgroundColor: 'bg-red-600',
    supported: true
  },
  {
    id: 'chase',
    name: 'Chase Bank',
    logo: '/banks/chase-logo.svg',
    backgroundColor: 'bg-blue-600',
    supported: true
  },
  {
    id: 'wells',
    name: 'Wells Fargo',
    logo: '/banks/wells-logo.svg',
    backgroundColor: 'bg-red-700',
    supported: true
  },
  {
    id: 'citi',
    name: 'Citibank',
    logo: '/banks/citi-logo.svg',
    backgroundColor: 'bg-blue-700',
    supported: true
  },
  {
    id: 'usbank',
    name: 'U.S. Bank',
    logo: '/banks/usbank-logo.svg',
    backgroundColor: 'bg-blue-800',
    supported: true
  },
  {
    id: 'pnc',
    name: 'PNC Bank',
    logo: '/banks/pnc-logo.svg',
    backgroundColor: 'bg-orange-600',
    supported: true
  },
  {
    id: 'valleystrong',
    name: 'Valley Strong Credit Union',
    logo: '/banks/valleystrong-logo.svg',
    backgroundColor: 'bg-green-600',
    supported: true
  }
];

const PROGRESS_STEPS = [
  { id: 1, name: 'Bank', status: 'current' },
  { id: 2, name: 'Consent', status: 'upcoming' },
  { id: 3, name: 'Confirmation', status: 'upcoming' },
  { id: 4, name: 'Complete', status: 'upcoming' }
];

const SECURITY_FEATURES = [
  { name: 'FAPI 2.0 Compliant', icon: CheckCircleIcon },
  { name: 'mTLS Secured', icon: CheckCircleIcon },
  { name: 'JWS Signed', icon: CheckCircleIcon },
  { name: 'GDPR Ready', icon: CheckCircleIcon }
];

export default function BankSelection() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);

  const filteredBanks = SUPPORTED_BANKS.filter(bank =>
    bank.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleBankSelect = (bank: Bank) => {
    setSelectedBank(bank);
    // Trigger FAPI OAuth flow
    initiateOpenBankingFlow(bank);
  };

  const initiateOpenBankingFlow = async (bank: Bank) => {
    try {
      console.log(`Initiating Open Banking flow for ${bank.name}`);
      // This will implement the actual FAPI OAuth2 flow
      // For now, we'll simulate the process
      setTimeout(() => {
        window.location.href = `/consent?bank=${bank.id}`;
      }, 1000);
    } catch (error) {
      console.error('Failed to initiate Open Banking flow:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sovr-dark via-slate-900 to-sovr-dark">
      {/* Header */}
      <header className="flex items-center justify-between p-6">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-10 h-10 bg-sovr-accent rounded-lg">
            <Zap className="w-6 h-6 text-sovr-dark font-bold" />
          </div>
          <h1 className="text-2xl font-bold text-sovr-text-primary">SOVR</h1>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 pb-12">
        {/* Title */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h2 className="text-4xl font-bold text-sovr-text-primary mb-4">
            Secure Open Banking Connection
          </h2>
          <p className="text-sovr-text-secondary text-lg">
            Connect your bank account securely in a few steps.
          </p>
        </motion.div>

        {/* Progress Steps */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center mb-12"
        >
          <nav aria-label="Progress">
            <ol className="flex items-center space-x-8">
              {PROGRESS_STEPS.map((step, stepIdx) => (
                <li key={step.name} className="relative">
                  <div className="flex items-center">
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                        step.status === 'current'
                          ? 'border-sovr-accent bg-sovr-accent text-sovr-dark'
                          : 'border-sovr-dark-border bg-sovr-dark text-sovr-text-secondary'
                      }`}
                    >
                      <span className="text-sm font-medium">{step.id}</span>
                    </div>
                    <span
                      className={`ml-3 text-sm font-medium ${
                        step.status === 'current'
                          ? 'text-sovr-accent'
                          : 'text-sovr-text-secondary'
                      }`}
                    >
                      {step.name}
                    </span>
                  </div>
                  {stepIdx < PROGRESS_STEPS.length - 1 && (
                    <div className="absolute top-5 left-10 w-16 h-px bg-sovr-dark-border" />
                  )}
                </li>
              ))}
            </ol>
          </nav>
        </motion.div>

        {/* Bank Selection Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-sovr-dark-card rounded-2xl p-8 shadow-2xl border border-sovr-dark-border"
        >
          <div className="mb-6">
            <h3 className="text-2xl font-semibold text-sovr-text-primary mb-2">
              Select Your Bank
            </h3>
            <p className="text-sovr-text-secondary">
              Your security is our priority. We use FAPI-grade standards to protect your data.
            </p>
          </div>

          {/* Search */}
          <div className="relative mb-8">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-sovr-text-secondary" />
            <input
              type="text"
              placeholder="Search for your bank..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-sovr-dark border border-sovr-dark-border rounded-xl py-4 pl-12 pr-4 text-sovr-text-primary placeholder-sovr-text-secondary focus:outline-none focus:ring-2 focus:ring-sovr-secondary focus:border-transparent"
            />
          </div>

          {/* Bank Grid */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {filteredBanks.map((bank) => (
              <motion.button
                key={bank.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleBankSelect(bank)}
                className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                  selectedBank?.id === bank.id
                    ? 'border-sovr-accent bg-sovr-accent/10'
                    : 'border-sovr-dark-border hover:border-sovr-secondary'
                } bg-sovr-dark hover:bg-sovr-dark-border/50`}
              >
                <div className={`w-16 h-16 ${bank.backgroundColor} rounded-full flex items-center justify-center mx-auto mb-3`}>
                  <span className="text-white font-bold text-lg">
                    {bank.name.split(' ').map(word => word[0]).join('')}
                  </span>
                </div>
                <h4 className="text-sovr-text-primary font-medium text-sm">
                  {bank.name}
                </h4>
              </motion.button>
            ))}
          </div>

          {/* Security Features */}
          <div className="grid grid-cols-4 gap-4">
            {SECURITY_FEATURES.map((feature) => (
              <div
                key={feature.name}
                className="flex items-center space-x-2 text-sovr-success"
              >
                <feature.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{feature.name}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Security Notice */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 p-6 bg-sovr-secondary/10 border border-sovr-secondary/20 rounded-xl"
        >
          <div className="flex items-start space-x-3">
            <ShieldCheckIcon className="w-6 h-6 text-sovr-secondary flex-shrink-0 mt-1" />
            <div>
              <h4 className="text-sovr-text-primary font-medium mb-2">
                Bank-Grade Security
              </h4>
              <p className="text-sovr-text-secondary text-sm">
                SOVR uses Financial-grade API (FAPI) 2.0 security standards with mutual TLS (mTLS) 
                and JSON Web Signature (JWS) encryption. Your banking credentials are never shared 
                with us - authentication happens directly with your bank.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
