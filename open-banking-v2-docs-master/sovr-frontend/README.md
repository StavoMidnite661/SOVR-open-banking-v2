# SOVR Open Banking Frontend

[![FAPI 2.0 Compliant](https://img.shields.io/badge/FAPI%202.0-Compliant-green)](https://openid.net/wg/fapi/)
[![Security Grade](https://img.shields.io/badge/Security-Bank%20Grade-blue)](https://openbanking.atlassian.net/wiki/spaces/DZ/pages/83919096/Open+Banking+Security+Profile+-+Implementer+s+Draft+v1.1.2)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)

> **FAPI 2.0-compliant Open Banking frontend that bridges SOVR's proprietary currency system with traditional banking infrastructure through secure, real-time payment processing.**

## 🏗️ **Project Overview**

The SOVR Open Banking Frontend is a sophisticated financial application that enables seamless integration between SOVR's internal currency system and traditional banking networks. Built with bank-grade security standards, this application serves as the primary interface for users to connect their bank accounts securely and process SOVR-to-USD transactions through established payment rails.

### **Key Capabilities**
- 🏦 **Secure Bank Integration** - Connect with major banks using FAPI 2.0 standards
- 💱 **Real-time Currency Exchange** - Internal SOVR-to-USD conversion engine
- 🔒 **Bank-Grade Security** - mTLS, JWS signing, and OAuth 2.1 compliance
- ⚡ **Live Payment Processing** - Stripe integration for real-world transactions
- 📱 **Responsive Design** - Mobile-first with PWA capabilities

---

## 🚀 **Quick Start**

### **Prerequisites**
- Node.js 18+ and npm/yarn
- Access to SOVR API endpoints
- Stripe account for payment processing (optional for demo)

### **Installation**

```bash
# Clone the repository
git clone [repository-url]
cd sovr-frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

---

## ⚙️ **Environment Configuration**

Create a `.env.local` file with the following variables:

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
NEXT_PUBLIC_SOVR_USD_RATE=50.00
NEXT_PUBLIC_SOVR_EXCHANGE_RATE_API=https://api.sovrpay.com/rates
NEXT_PUBLIC_SOVR_CONVERSION_ENABLED=true

# Stripe Integration (Optional)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...

# Development
NODE_ENV=development
```

---

## 🏗️ **Architecture Overview**

```
┌─────────────────────────────────────────────────────────────┐
│                    SOVR Open Banking Frontend               │
├─────────────────┬─────────────────┬─────────────────────────┤
│   User Interface   │   Core Services   │   Security Layer      │
│                    │                   │                       │
│ • Bank Selection   │ • SOVR Exchange   │ • FAPI 2.0 Client    │
│ • Consent Flow     │ • Payment Flow    │ • mTLS Authentication │
│ • Payment UI       │ • Real-time Rates │ • JWS Request Signing│
│ • Status Display   │ • Transaction Mgmt│ • OAuth 2.1 Handler  │
└─────────────────┴─────────────────┴─────────────────────────┘
           │                    │                    │
           ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   Bank APIs      │  │   SOVR Backend   │  │   Stripe API     │
│ (FAPI Compliant) │  │   Services       │  │   (Payments)     │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

### **Core Components**

| Component | Purpose | Key Files |
|-----------|---------|-----------|
| **BankSelection** | Bank selection interface | `components/BankSelection.tsx` |
| **ConsentFlow** | OAuth consent management | `pages/consent.tsx` |
| **ExchangeDemo** | SOVR exchange interface | `components/ExchangeDemo.tsx` |
| **PaymentFlow** | Payment processing | `pages/live-payment.tsx` |
| **SOVRExchange** | Currency conversion service | `services/sovrExchange.ts` |

---

## 🔒 **Security Features**

### **FAPI 2.0 Compliance**
- ✅ **Mutual TLS (mTLS)** - Certificate-based authentication
- ✅ **JSON Web Signature (JWS)** - Request/response integrity
- ✅ **OAuth 2.1** - Secure authorization flows
- ✅ **PKCE** - Proof Key for Code Exchange
- ✅ **State Parameter** - CSRF protection

### **Security Headers**
```javascript
// Configured in next.config.js
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: [strict policy]
Referrer-Policy: strict-origin-when-cross-origin
```

### **Data Protection**
- 🔐 All banking credentials remain with the bank (never shared with SOVR)
- 🛡️ End-to-end encryption for all financial data
- 🔑 Secure token storage with automatic rotation
- 📋 Comprehensive audit logging

---

## 💱 **SOVR Exchange System**

The application includes a sophisticated internal exchange system that converts SOVR units to USD:

### **Exchange Features**
- **Base Rate**: 1 SOVR = $50.00 USD (configurable)
- **Real-time Updates**: Rates refresh every 30 seconds
- **Volatility Simulation**: Market-like price movements
- **Transaction Validation**: Built-in amount and limit checks
- **Fee Calculation**: Ready for future fee implementation

### **Usage Example**

```typescript
import { useSOVRExchange } from '../hooks/useSOVRExchange';

const MyComponent = () => {
  const exchange = useSOVRExchange();
  
  // Convert 100 SOVR to USD
  const result = exchange.convertSOVRToUSD(100);
  // Result: { sovrAmount: 100, usdAmount: 5000.00, rate: 50.00, ... }
  
  return (
    <div>
      <p>Current Rate: 1 SOVR = ${exchange.currentRate.toFixed(2)} USD</p>
      <p>100 SOVR = ${result?.usdAmount.toFixed(2)} USD</p>
    </div>
  );
};
```

---

## 🏦 **Supported Banks**

The application currently supports integration with:

- **Bank of America** - Personal and business accounts
- **Chase Bank** - Full service banking
- **Wells Fargo** - Consumer and commercial
- **Citibank** - Global banking services
- **U.S. Bank** - Regional and national services
- **PNC Bank** - East Coast banking
- **Valley Strong Credit Union** - Community banking

### **Adding New Banks**

```typescript
// In components/BankSelection.tsx
const SUPPORTED_BANKS: Bank[] = [
  {
    id: 'newbank',
    name: 'New Bank',
    logo: '/banks/newbank-logo.svg',
    backgroundColor: 'bg-purple-600',
    supported: true
  }
];
```

---

## 🚀 **Deployment**

### **Development**
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript validation
```

### **Docker Deployment**
```bash
# Build Docker image
docker build -t sovr-open-banking .

# Run container
docker run -p 3000:3000 sovr-open-banking
```

### **Production Deployment**

#### **Vercel (Recommended)**
```bash
npm install -g vercel
vercel deploy --prod
```

#### **Manual Deployment**
```bash
npm run build
npm run export
# Deploy the 'out' directory to your CDN
```

### **Environment-Specific Configurations**

| Environment | Base URL | Security Level |
|-------------|----------|----------------|
| **Development** | `localhost:3000` | Relaxed (for testing) |
| **Staging** | `staging.sovrpay.com` | Production-like |
| **Production** | `pay.sovrpay.com` | Maximum security |

---

## 📱 **Mobile & PWA Support**

The application is fully responsive and includes Progressive Web App capabilities:

- ✅ **Mobile-first Design** - Optimized for touch interfaces
- ✅ **Offline Capability** - Basic functionality without internet
- ✅ **App-like Experience** - Install on device home screen
- ✅ **Biometric Authentication** - Face/fingerprint support
- ✅ **Push Notifications** - Payment status updates

---

## 🧪 **Testing**

### **Test Environment Setup**

The application includes sandbox integration with Stripe Open Banking:

**Test Credentials:**
```
Base URL: https://rs1.sandbox.stripeopenbanking.com
Auth Server: https://auth1.sandbox.stripeopenbanking.com

Test Accounts:
- Username: rora / Password: rora.
- Username: mits / Password: mits.
- Username: ivsa / Password: ivsa.
```

### **Running Tests**
```bash
npm test              # Run unit tests
npm run test:e2e      # End-to-end tests
npm run test:fapi     # FAPI compliance tests
```

---

## 🛠️ **Development**

### **Project Structure**

```
sovr-frontend/
├── components/           # React components
│   ├── BankSelection.tsx    # Bank selection UI
│   ├── ExchangeDemo.tsx     # Exchange interface
│   └── ...
├── pages/               # Next.js pages
│   ├── index.tsx           # Home page
│   ├── consent.tsx         # Consent flow
│   ├── payment.tsx         # Payment processing
│   └── api/                # API routes
├── services/            # Business logic
│   ├── sovrExchange.ts     # Exchange service
│   ├── liveStripeClient.ts # Stripe integration
│   └── ...
├── hooks/               # React hooks
│   ├── useSOVRExchange.ts  # Exchange hook
│   └── ...
├── styles/              # CSS and styling
└── public/              # Static assets
```

### **Code Style & Standards**

- **TypeScript** for type safety
- **ESLint + Prettier** for code formatting
- **Husky** for pre-commit hooks
- **Conventional Commits** for commit messages

### **Contributing Guidelines**

1. **Fork the repository** and create a feature branch
2. **Follow coding standards** and include tests
3. **Submit a Pull Request** with clear description
4. **Ensure CI passes** all checks and tests

---

## 📚 **API Reference**

### **SOVR Exchange API**

#### **Get Current Rate**
```typescript
GET /api/exchange/rate
Response: { rate: number, timestamp: number }
```

#### **Convert SOVR to USD**
```typescript
POST /api/exchange/convert
Body: { sovrAmount: number }
Response: ExchangeResult
```

### **Payment Processing API**

#### **Create Payment Intent**
```typescript
POST /api/create-live-payment
Body: { sovrAmount: number, customerEmail: string }
Response: { paymentIntent: object, conversion: ExchangeResult }
```

*For complete API documentation, see [API_REFERENCE.md](./docs/API_REFERENCE.md)*

---

## 🔧 **Configuration**

### **Custom Branding**

Update `tailwind.config.js` to customize the application's appearance:

```javascript
colors: {
  sovr: {
    primary: '#YOUR_PRIMARY_COLOR',
    accent: '#YOUR_ACCENT_COLOR',
    // ... other colors
  }
}
```

### **Exchange Rate Configuration**

```bash
# Environment variables
NEXT_PUBLIC_SOVR_USD_RATE=50.00        # Base exchange rate
SOVR_VOLATILITY_RANGE=0.05             # 5% volatility simulation
SOVR_UPDATE_INTERVAL=30000             # 30 seconds
```

---

## 📞 **Support & Documentation**

- 📖 **Technical Docs**: `/docs` folder in this repository
- 🔒 **Security Issues**: security@sovrpay.com
- 🐛 **Bug Reports**: Create an issue in this repository
- 💬 **General Questions**: support@sovrpay.com

### **Additional Resources**

- [FAPI 2.0 Specification](https://openid.net/specs/fapi-2_0-security-profile.html)
- [Open Banking UK Standards](https://standards.openbanking.org.uk/)
- [SOVR Pay Documentation](https://docs.sovrpay.com)

---

## 🎯 **Roadmap**

### **Immediate (Q1)**
- [ ] Additional bank integrations
- [ ] Enhanced mobile experience
- [ ] Real-time notifications

### **Short-term (Q2)**
- [ ] Bulk payment processing
- [ ] Scheduled transfers
- [ ] Multi-currency support

### **Long-term (Q3+)**
- [ ] Smart contract integration
- [ ] DeFi protocol connections
- [ ] Advanced analytics dashboard

---

## 📄 **License**

**PROPRIETARY** - SOVR Development Holdings LLC

This software is proprietary and confidential. Unauthorized copying, distribution, or modification is strictly prohibited.

---

## 🤝 **Acknowledgments**

Built with ❤️ by the SOVR Development Team

- **FINTECH Architect**: System design and security architecture
- **Creative Officer**: UX/UI design and user experience
- **Network & Security Guardian**: Security protocols and compliance

---

*This README is living documentation. Keep it updated as the project evolves.*

**Last Updated**: December 2024 | **Version**: 1.0.0
