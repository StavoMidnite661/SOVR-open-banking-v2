/**
 * SOVR ACH Smart Contract Integration
 * 
 * This service integrates with the ACHProcessor smart contract for
 * blockchain-based ACH processing and ISO 20022 messaging
 */

import { ethers } from 'ethers';

// ACH Processor Smart Contract ABI (extracted from your Solidity code)
const ACH_PROCESSOR_ABI = [
  "function registerUser(string accountNumber, string routingNumber) public",
  "function generateMICRNumber(address user) public view returns (string)",
  "function initiatePOSPurchase(uint256 amount, string retailerId) public",
  "function sendISO20022Message(string messageId, string transactionId, string sender, string receiver, uint256 amount, string currency, string transactionDate, string settlementDate, string paymentDetails) public",
  "function settleACH(uint256 index, bool success) public",
  "function balanceOf(address account) public view returns (uint256)",
  "function isUserRegistered(address user) public view returns (bool)",
  "function pendingAchTransactions(uint256 index) public view returns (tuple(address user, uint256 amount, string retailerId, bool settled, uint256 timestamp, string micrNumber))",
  "event UserRegistered(address indexed user)",
  "event POSPurchase(address indexed user, uint256 amount, string retailerId, bytes32 transactionReference)",
  "event ACHSettled(uint256 indexed index, bool success)",
  "event MICRGenerated(address indexed user, string micrNumber)",
  "event ISO20022MessageSent(string messageId, string transactionId, string sender, string receiver, uint256 amount, string currency)"
];

interface ACHTransaction {
  user: string;
  amount: string;
  retailerId: string;
  settled: boolean;
  timestamp: number;
  micrNumber: string;
}

interface ISO20022Message {
  messageId: string;
  transactionId: string;
  sender: string;
  receiver: string;
  amount: string;
  currency: string;
  transactionDate: string;
  settlementDate: string;
  paymentDetails: string;
}

class ACHSmartContractService {
  private provider: ethers.Provider | null = null;
  private signer: ethers.Signer | null = null;
  private contract: ethers.Contract | null = null;
  private contractAddress: string;

  constructor(contractAddress?: string) {
    // Use environment variable or provided address
    this.contractAddress = contractAddress || process.env.NEXT_PUBLIC_ACH_CONTRACT_ADDRESS || '';
    this.initializeProvider();
  }

  /**
   * Initialize Web3 provider (MetaMask or other wallet)
   */
  private async initializeProvider(): Promise<void> {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      this.provider = new ethers.BrowserProvider((window as any).ethereum);
      this.signer = await this.provider.getSigner();
      
      if (this.contractAddress) {
        this.contract = new ethers.Contract(this.contractAddress, ACH_PROCESSOR_ABI, this.signer);
      }
    }
  }

  /**
   * Connect wallet and initialize contract
   */
  public async connectWallet(): Promise<string> {
    if (!this.provider) {
      throw new Error('No Web3 provider found. Please install MetaMask.');
    }

    await (window as any).ethereum.request({ method: 'eth_requestAccounts' });
    this.signer = await this.provider.getSigner();
    const address = await this.signer.getAddress();
    
    if (this.contractAddress) {
      this.contract = new ethers.Contract(this.contractAddress, ACH_PROCESSOR_ABI, this.signer);
    }

    return address;
  }

  /**
   * Register user with bank account details
   */
  public async registerUser(accountNumber: string, routingNumber: string): Promise<string> {
    if (!this.contract) {
      throw new Error('Smart contract not initialized');
    }

    const tx = await this.contract.registerUser(accountNumber, routingNumber);
    await tx.wait();
    
    return tx.hash;
  }

  /**
   * Check if user is registered
   */
  public async isUserRegistered(address: string): Promise<boolean> {
    if (!this.contract) {
      throw new Error('Smart contract not initialized');
    }

    return await this.contract.isUserRegistered(address);
  }

  /**
   * Get user's ACHCR token balance
   */
  public async getBalance(address: string): Promise<string> {
    if (!this.contract) {
      throw new Error('Smart contract not initialized');
    }

    const balance = await this.contract.balanceOf(address);
    return ethers.formatEther(balance);
  }

  /**
   * Generate MICR number for user
   */
  public async generateMICRNumber(userAddress: string): Promise<string> {
    if (!this.contract) {
      throw new Error('Smart contract not initialized');
    }

    return await this.contract.generateMICRNumber(userAddress);
  }

  /**
   * Initiate POS purchase using SOVR -> ACH flow
   */
  public async initiatePOSPurchase(amount: string, retailerId: string): Promise<string> {
    if (!this.contract) {
      throw new Error('Smart contract not initialized');
    }

    // Convert amount to wei
    const amountWei = ethers.parseEther(amount);
    
    const tx = await this.contract.initiatePOSPurchase(amountWei, retailerId);
    await tx.wait();
    
    return tx.hash;
  }

  /**
   * Send ISO 20022 compliant message
   */
  public async sendISO20022Message(message: ISO20022Message): Promise<string> {
    if (!this.contract) {
      throw new Error('Smart contract not initialized');
    }

    const amountWei = ethers.parseEther(message.amount);
    
    const tx = await this.contract.sendISO20022Message(
      message.messageId,
      message.transactionId,
      message.sender,
      message.receiver,
      amountWei,
      message.currency,
      message.transactionDate,
      message.settlementDate,
      message.paymentDetails
    );
    
    await tx.wait();
    return tx.hash;
  }

  /**
   * Get pending ACH transaction by index
   */
  public async getPendingTransaction(index: number): Promise<ACHTransaction> {
    if (!this.contract) {
      throw new Error('Smart contract not initialized');
    }

    const tx = await this.contract.pendingAchTransactions(index);
    
    return {
      user: tx.user,
      amount: ethers.formatEther(tx.amount),
      retailerId: tx.retailerId,
      settled: tx.settled,
      timestamp: Number(tx.timestamp),
      micrNumber: tx.micrNumber
    };
  }

  /**
   * Listen for smart contract events
   */
  public setupEventListeners(callbacks: {
    onUserRegistered?: (user: string) => void;
    onPOSPurchase?: (user: string, amount: string, retailerId: string, txRef: string) => void;
    onACHSettled?: (index: number, success: boolean) => void;
    onISO20022Sent?: (messageId: string, transactionId: string) => void;
  }): void {
    if (!this.contract) {
      throw new Error('Smart contract not initialized');
    }

    // Listen for UserRegistered events
    if (callbacks.onUserRegistered) {
      this.contract.on('UserRegistered', (user) => {
        callbacks.onUserRegistered!(user);
      });
    }

    // Listen for POSPurchase events
    if (callbacks.onPOSPurchase) {
      this.contract.on('POSPurchase', (user, amount, retailerId, txRef) => {
        callbacks.onPOSPurchase!(user, ethers.formatEther(amount), retailerId, txRef);
      });
    }

    // Listen for ACHSettled events
    if (callbacks.onACHSettled) {
      this.contract.on('ACHSettled', (index, success) => {
        callbacks.onACHSettled!(Number(index), success);
      });
    }

    // Listen for ISO20022MessageSent events
    if (callbacks.onISO20022Sent) {
      this.contract.on('ISO20022MessageSent', (messageId, transactionId) => {
        callbacks.onISO20022Sent!(messageId, transactionId);
      });
    }
  }

  /**
   * Create ISO 20022 message for SOVR payment
   */
  public createISO20022Message(
    sovrAmount: number,
    usdAmount: number,
    customerEmail: string,
    retailerId: string = 'SOVR_PAY'
  ): ISO20022Message {
    const timestamp = new Date();
    const messageId = `SOVR-${Date.now()}`;
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    return {
      messageId,
      transactionId,
      sender: 'SOVR_PAYMENT_SYSTEM',
      receiver: retailerId,
      amount: usdAmount.toString(),
      currency: 'USD',
      transactionDate: timestamp.toISOString().split('T')[0],
      settlementDate: timestamp.toISOString().split('T')[0],
      paymentDetails: `SOVR Payment: ${sovrAmount} SOVR -> ${usdAmount} USD for ${customerEmail}`
    };
  }
}

// Export singleton instance
export const achSmartContract = new ACHSmartContractService();

// Export types
export type { ACHTransaction, ISO20022Message };
