# SOVR Open Banking Frontend - AI Memory State

**System Context**: FAPI 2.0-compliant Open Banking frontend application that bridges SOVR's proprietary currency system with traditional banking infrastructure.

**Last Updated**: December 2024 | **Memory Version**: 1.0.0

---

## 🧠 **SYSTEM OVERVIEW FOR AI AGENTS**

### **Application Purpose & Core Function**
The SOVR Open Banking Frontend serves as a secure financial bridge, enabling SOVR currency holders to interact with traditional banking systems through compliant Open Banking standards. The application converts SOVR units to USD internally and processes payments through established financial rails.

**Key Value Proposition**: Makes SOVR spendable in the real world while maintaining security and compliance standards.

---

## 🏗️ **ARCHITECTURAL BLUEPRINT**

### **System Architecture Pattern**
```
┌─────────────────────────────────────────────────────────────┐
│                  SOVR OPEN BANKING FRONTEND                 │
├─────────────────┬─────────────────┬─────────────────────────┤
│  PRESENTATION   │   BUSINESS      │    INTEGRATION         │
│     LAYER       │     LOGIC       │       LAYER            │
│                 │                 │                        │
│ • Next.js Pages │ • Exchange Svc  │ • FAPI 2.0 Client     │
│ • React Comps   │ • Payment Svc   │ • Bank APIs (OAuth)   │
│ • UI States     │ • Consent Mgmt  │ • Stripe Integration  │
│ • Animations    │ • Validation    │ • SOVR Backend APIs   │
└─────────────────┴─────────────────┴─────────────────────────┘
           │                    │                    │
           ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   USER DEVICE    │  │ SOVR ECOSYSTEM  │  │  EXTERNAL APIS  │
│ (Browser/Mobile) │  │   (Backend)     │  │ (Banks/Stripe)  │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

### **Core Components Map**

| **Component** | **Path** | **Purpose** | **Dependencies** |
|---------------|----------|-------------|------------------|
| **BankSelection** | `components/BankSelection.tsx` | Bank selection UI with search and filtering | `@heroicons/react`, `framer-motion` |
| **ConsentFlow** | `pages/consent.tsx` | OAuth consent management and permissions | `useSOVRExchange`, `next/router` |
| **ExchangeDemo** | `components/ExchangeDemo.tsx` | Real-time SOVR-USD conversion interface | `useSOVRExchange`, `useRealTimeExchange` |
| **LivePayment** | `pages/live-payment.tsx` | Stripe payment processing with SOVR conversion | `@stripe/react-stripe-js`, `useSOVRExchange` |
| **SOVRExchange** | `services/sovrExchange.ts` | Internal currency conversion engine | None (standalone service) |
| **ExchangeHook** | `hooks/useSOVRExchange.ts` | React hook for exchange functionality | `sovrExchange` service |

---

## 📊 **DATA FLOW PATTERNS**

### **User Journey Flow**
```
User Entry → Bank Selection → Consent Grant → Payment Processing → Completion
    │             │              │                │                 │
    ▼             ▼              ▼                ▼                 ▼
  Home Page   BankSelection   Consent Page   Payment Page      Success Page
  (index.tsx)   Component      (consent.tsx)  (live-payment)   (embedded UI)
```

### **SOVR Exchange Data Flow**
```
Input: SOVR Amount
    │
    ▼
sovrExchange.convertSOVRToUSD()
    │
    ├── Rate Calculation (Base Rate + Volatility)
    ├── Validation (Amount limits, format)
    ├── Transaction ID Generation
    │
    ▼
Output: ExchangeResult {
  sovrAmount: number,
  usdAmount: number,
  rate: number,
  timestamp: number,
  transactionId: string
}
```

### **Security Flow - FAPI 2.0 Compliance**
```
1. mTLS Handshake → 2. OAuth 2.1 Init → 3. JWS Signing → 4. Bank API Call
        │                    │                 │              │
        ▼                    ▼                 ▼              ▼
   Certificate        Authorization      Request           Secure
   Validation           Server            Integrity        Response
```

---

## 🔧 **TECHNICAL STACK DETAILS**

### **Frontend Framework**
- **Next.js 14**: React framework with SSR/SSG capabilities
- **React 18**: UI library with concurrent features
- **TypeScript 5**: Type safety and developer experience

### **Styling & UI**
- **Tailwind CSS**: Utility-first CSS framework
- **Custom Design System**: SOVR-branded color palette and components
- **Framer Motion**: Animation library for smooth interactions
- **Headless UI**: Unstyled, accessible UI components

### **State Management**
- **React Hooks**: Local state management (useState, useEffect)
- **Custom Hooks**: Business logic encapsulation (useSOVRExchange)
- **Service Layer**: Singleton services for shared functionality

### **Security Implementation**
- **Next.js Security Headers**: CSP, HSTS, X-Frame-Options
- **Environment Variables**: Secure configuration management
- **Client-side Validation**: Input sanitization and validation

---

## 🔐 **SECURITY ARCHITECTURE**

### **FAPI 2.0 Compliance Stack**
```
┌─────────────────────────────────────────────────────────┐
│                 SECURITY LAYERS                         │
├─────────────────┬─────────────────┬─────────────────────┤
│   APPLICATION   │   TRANSPORT     │   AUTHENTICATION   │
│                 │                 │                     │
│ • Input Valid   │ • HTTPS/TLS 1.3 │ • OAuth 2.1        │
│ • XSS Prevent   │ • Certificate   │ • mTLS Certificates│
│ • CSRF Tokens   │   Pinning       │ • JWS Signatures   │
│ • Content CSP   │ • HSTS Headers  │ • PKCE Flow        │
└─────────────────┴─────────────────┴─────────────────────┘
```

### **Security Configuration (Next.js)**
```javascript
// next.config.js security headers
{
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': "default-src 'self'; connect-src 'self' https://*.stripeopenbanking.com"
}
```

---

## 🔄 **INTEGRATION PATTERNS**

### **External Service Integrations**

| **Service** | **Purpose** | **Authentication** | **Data Format** |
|-------------|-------------|-------------------|-----------------|
| **Stripe Open Banking** | Bank account connection | OAuth 2.1 + mTLS | JSON/REST |
| **Stripe Payments** | Payment processing | API Key | JSON/REST |
| **SOVR Backend** | User management, analytics | JWT + API Key | JSON/REST |

### **API Endpoints (Internal)**

#### **Exchange Service**
```typescript
// Get current exchange rate
GET /api/exchange/rate
Response: { rate: number, timestamp: number, volatility: number }

// Convert SOVR to USD
POST /api/exchange/convert
Body: { sovrAmount: number }
Response: ExchangeResult

// Get rate history
GET /api/exchange/history?hours=24
Response: Array<{timestamp: number, rate: number}>
```

#### **Payment Processing**
```typescript
// Create payment intent
POST /api/create-live-payment
Body: { 
  sovrAmount: number, 
  customerEmail: string,
  customerName: string,
  description?: string 
}
Response: { 
  paymentIntent: StripePaymentIntent,
  conversion: ExchangeResult,
  error?: string 
}
```

---

## 💾 **DATA MODELS & TYPES**

### **Core TypeScript Interfaces**

```typescript
// Bank representation
interface Bank {
  id: string;
  name: string;
  logo: string;
  backgroundColor: string;
  supported: boolean;
}

// Exchange result
interface ExchangeResult {
  sovrAmount: number;
  usdAmount: number;
  rate: number;
  timestamp: number;
  transactionId: string;
}

// Exchange configuration
interface ExchangeConfig {
  baseRate: number;          // Default: 50.00 (1 SOVR = $50 USD)
  volatilityRange: number;   // Default: 0.05 (5% volatility)
  updateInterval: number;    // Default: 30000 (30 seconds)
}
```

---

## 🌐 **ENVIRONMENT CONFIGURATIONS**

### **Development Environment**
```bash
NEXT_PUBLIC_FAPI_MODE=relaxed
NEXT_PUBLIC_OPEN_BANKING_BASE_URL=https://rs1.sandbox.stripeopenbanking.com
NEXT_PUBLIC_SOVR_USD_RATE=50.00
NODE_ENV=development
```

### **Production Environment**
```bash
NEXT_PUBLIC_FAPI_MODE=strict
NEXT_PUBLIC_OPEN_BANKING_BASE_URL=https://api.stripeopenbanking.com
NEXT_PUBLIC_MTLS_ENABLED=true
NEXT_PUBLIC_JWS_SIGNING_ENABLED=true
NODE_ENV=production
```

---

## 🚀 **DEPLOYMENT TOPOLOGY**

### **Recommended Deployment Stack**
```
┌─────────────────────────────────────────────────────────┐
│                    PRODUCTION                           │
├─────────────────┬─────────────────┬─────────────────────┤
│      CDN        │   APPLICATION   │     BACKEND         │
│   (Vercel)      │   (Next.js)     │   (SOVR APIs)       │
│                 │                 │                     │
│ • Static Assets │ • SSR/SSG       │ • User Management   │
│ • Image Opt     │ • API Routes    │ • Transaction Log   │
│ • Edge Caching  │ • Middleware    │ • Analytics         │
└─────────────────┴─────────────────┴─────────────────────┘
```

### **Build & Deploy Process**
```bash
1. npm run build        # Next.js production build
2. npm run type-check   # TypeScript validation
3. npm run lint         # Code quality check
4. vercel deploy --prod # Deploy to production
```

---

## 🎯 **KEY BUSINESS LOGIC**

### **SOVR Exchange Logic**
```typescript
class SOVRExchangeService {
  // Core conversion: SOVR → USD
  convertSOVRToUSD(sovrAmount: number): ExchangeResult {
    const rate = this.getCurrentRate();
    const usdAmount = sovrAmount * rate;
    
    return {
      sovrAmount,
      usdAmount: Math.round(usdAmount * 100) / 100,
      rate,
      timestamp: Date.now(),
      transactionId: this.generateTransactionId()
    };
  }
  
  // Rate updates with volatility simulation
  private updateRateIfNeeded(): void {
    if (this.shouldUpdateRate()) {
      const variation = this.calculateMarketVariation();
      this.currentRate = this.baseRate * (1 + variation);
      this.enforceRateBounds();
    }
  }
}
```

### **Payment Flow State Machine**
```
INITIAL → BANK_SELECTED → CONSENT_GRANTED → PAYMENT_INITIATED → PROCESSING → COMPLETE
   │            │              │                    │              │           │
   ▼            ▼              ▼                    ▼              ▼           ▼
 Home      Bank Select    Consent Page       Payment Form    Processing    Success
```

---

## 🔍 **DEBUGGING & MONITORING**

### **Key Debugging Points**
1. **Exchange Rate Updates**: Check `sovrExchange.getCurrentRate()` and `lastUpdate` timestamp
2. **Payment Flow**: Monitor Stripe payment intent status and webhook responses
3. **Security Headers**: Verify FAPI compliance headers in network tab
4. **API Integration**: Check console for OAuth flow and API response errors

### **Common Issues & Solutions**

| **Issue** | **Likely Cause** | **Solution** |
|-----------|------------------|--------------|
| Exchange rate not updating | Service worker or interval issue | Clear cache, check `updateRateIfNeeded()` |
| Bank selection fails | FAPI configuration error | Verify environment variables |
| Payment processing stuck | Stripe key or webhook issue | Check Stripe dashboard and logs |
| Security headers missing | Next.js config problem | Review `next.config.js` headers |

---

## 📈 **PERFORMANCE CONSIDERATIONS**

### **Optimization Strategies**
- **Code Splitting**: Dynamic imports for heavy components
- **Image Optimization**: Next.js Image component with WebP/AVIF
- **Bundle Analysis**: Regular webpack-bundle-analyzer runs
- **Caching**: Static generation for bank logos and public data

### **Performance Budgets**
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **Time to Interactive**: < 3.0s

---

## 🧩 **EXTENSION POINTS**

### **Adding New Banks**
```typescript
// Update SUPPORTED_BANKS array in components/BankSelection.tsx
{
  id: 'newbank',
  name: 'New Bank Name',
  logo: '/banks/newbank-logo.svg',
  backgroundColor: 'bg-brand-color',
  supported: true
}
```

### **Custom Exchange Rates**
```typescript
// Override in services/sovrExchange.ts constructor
this.config = {
  baseRate: parseFloat(process.env.NEXT_PUBLIC_SOVR_USD_RATE || '50.00'),
  volatilityRange: 0.05,  // Adjust market simulation
  updateInterval: 30000   // Rate update frequency
};
```

### **Payment Provider Integration**
```typescript
// Add new payment service alongside Stripe
export class NewPaymentProvider implements PaymentProvider {
  async createPayment(amount: number): Promise<PaymentResult> {
    // Implementation
  }
}
```

---

## 🎯 **AI AGENT GUIDELINES**

### **When Working with This System**
1. **Always verify environment configuration** before making changes
2. **Check FAPI compliance** when modifying security-related code
3. **Test exchange rate calculations** with various amounts and edge cases
4. **Validate payment flows** in sandbox environment before production
5. **Review security headers** after any configuration changes

### **Common AI Agent Tasks**
- **Adding new bank integrations**: Update SUPPORTED_BANKS constant and test OAuth flow
- **Modifying exchange rates**: Update base rate in environment and test conversion accuracy
- **Enhancing security**: Review and update security headers, add new validation rules
- **Performance optimization**: Analyze bundle size, implement lazy loading for components
- **UI improvements**: Update Tailwind config, add new animations or interactions

---

*This memory state should be referenced by AI agents working on the SOVR Open Banking Frontend to understand system architecture, data flows, and key integration points.*

**Memory Refresh Trigger**: Update this document when major architectural changes occur or new integrations are added.
