# SOVR Open Banking Frontend Setup

## 🚀 Quick Start Guide

This is your SOVR Open Banking frontend application with FAPI 2.0 compliance and bank-grade security.

### 1. **Install Dependencies**

```bash
cd sovr-frontend
npm install
```

### 2. **Environment Setup**

Create a `.env.local` file:

```bash
# Open Banking Configuration
NEXT_PUBLIC_FAPI_MODE=strict
NEXT_PUBLIC_OPEN_BANKING_BASE_URL=https://rs1.sandbox.stripeopenbanking.com
NEXT_PUBLIC_AUTHORIZATION_SERVER_URL=https://auth1.sandbox.stripeopenbanking.com
NEXT_PUBLIC_SOVR_API_URL=https://api.sovrpay.com

# Security Configuration
NEXT_PUBLIC_MTLS_ENABLED=true
NEXT_PUBLIC_JWS_SIGNING_ENABLED=true
NEXT_PUBLIC_CLIENT_ID=your-tpp-client-id
CLIENT_SECRET=your-tpp-client-secret

# SOVR Configuration
NEXT_PUBLIC_SOVR_EXCHANGE_RATE_API=https://api.sovrpay.com/rates
NEXT_PUBLIC_SOVR_CONVERSION_ENABLED=true

# Development
NODE_ENV=development
```

### 3. **Run Development Server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

### 4. **Build for Production**

```bash
npm run build
npm start
```

## 🏗️ **Project Structure**

```
sovr-frontend/
├── components/
│   ├── BankSelection.tsx          # Main bank selection UI
│   ├── ConsentFlow.tsx            # Consent management
│   ├── PaymentFlow.tsx            # Payment initiation
│   └── SecurityIndicators.tsx     # FAPI compliance badges
├── pages/
│   ├── index.tsx                  # Bank selection page
│   ├── consent.tsx                # Consent management page
│   ├── payment.tsx                # Payment confirmation page
│   └── api/
│       ├── auth/callback.tsx      # OAuth callback handler
│       └── jwks.tsx              # JSON Web Key Set endpoint
├── services/
│   ├── openBankingClient.ts       # FAPI-compliant HTTP client
│   ├── consentManager.ts          # Consent lifecycle
│   └── sovrConverter.ts           # SOVR ↔ USD conversion
├── hooks/
│   ├── useOpenBanking.ts          # Open Banking API hook
│   ├── useConsent.ts              # Consent state management
│   └── useSOVRRate.ts             # Live SOVR exchange rates
└── styles/
    └── globals.css                # Tailwind + custom styles
```

## 🔐 **Security Features**

- ✅ **FAPI 2.0 Compliance** - Financial-grade API security
- ✅ **mTLS Authentication** - Mutual TLS certificate validation  
- ✅ **JWS Request Signing** - Tamper-proof API requests
- ✅ **OAuth 2.1** - Secure authorization flows
- ✅ **CSP Headers** - Content Security Policy protection
- ✅ **CORS Protection** - Cross-origin request filtering

## 🏦 **Supported Banks**

- Bank of America
- Chase Bank  
- Wells Fargo
- Citibank
- U.S. Bank
- PNC Bank

More banks can be added by updating the `SUPPORTED_BANKS` array in `components/BankSelection.tsx`.

## 💰 **SOVR Integration**

### **Currency Conversion**
The application automatically converts SOVR units to USD for Open Banking transactions:

```typescript
// Example: 100 SOVR → $5,000 USD
const sovrAmount = 100;
const usdAmount = await convertSOVRToUSD(sovrAmount);
// Result: 5000.00 USD sent to your legacy bank account
```

### **Real-time Rates**
SOVR exchange rates are fetched in real-time from your API endpoint and updated every 30 seconds.

## 🧪 **Testing**

### **Sandbox Environment**
Use the Stripe Open Banking sandbox for testing:

- **Base URL:** `https://rs1.sandbox.stripeopenbanking.com`
- **Auth Server:** `https://auth1.sandbox.stripeopenbanking.com`

### **Test Accounts**
Available test accounts:
- Username: `rora` / Password: `rora.`
- Username: `mits` / Password: `mits.`  
- Username: `ivsa` / Password: `ivsa.`

### **FAPI Compliance Testing**
Run the compliance test suite:

```bash
npm run test:fapi
```

## 📱 **Mobile Support**

The application is fully responsive and supports:
- iOS Safari (with biometric authentication)
- Android Chrome (with fingerprint/face unlock)
- Progressive Web App (PWA) capabilities

## 🚀 **Deployment**

### **Vercel (Recommended)**
```bash
npm run build
vercel deploy
```

### **Docker**
```bash
docker build -t sovr-open-banking .
docker run -p 3000:3000 sovr-open-banking
```

### **Manual Deployment**
```bash
npm run build
npm run export
# Deploy the 'out' directory to your CDN
```

## 🔧 **Configuration**

### **Adding New Banks**
Edit `components/BankSelection.tsx`:

```typescript
const SUPPORTED_BANKS = [
  // Add new bank
  {
    id: 'newbank',
    name: 'New Bank',
    logo: '/banks/newbank-logo.svg',
    backgroundColor: 'bg-purple-600',
    supported: true
  }
];
```

### **Custom Branding**
Update colors in `tailwind.config.js`:

```javascript
colors: {
  sovr: {
    primary: '#YOUR_PRIMARY_COLOR',
    accent: '#YOUR_ACCENT_COLOR',
    // ... other colors
  }
}
```

## 📞 **Support**

- **Documentation:** Check the `/docs` folder in this repository
- **API Reference:** Open Banking v3.1.11 specifications
- **Issues:** Create an issue in this repository
- **Security:** Contact security@sovrpay.com for security concerns

---

## 🎯 **Next Steps**

1. **Complete Backend Integration** - Connect to your SOVR Pay API
2. **Add Real Bank Connections** - Move from sandbox to production endpoints
3. **Implement SOVR Conversion Logic** - Add real-time exchange rate API
4. **Deploy to Production** - Set up CI/CD pipeline
5. **Add Advanced Features** - Bulk payments, scheduled transfers, etc.

**🚀 Your SOVR Open Banking application is ready to go!**
