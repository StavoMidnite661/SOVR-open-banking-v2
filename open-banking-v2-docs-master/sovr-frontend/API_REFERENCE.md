# SOVR Open Banking Frontend - API Reference

**Document Version**: 1.0.0  
**Last Updated**: December 2024  
**API Version**: v1  
**Base URL**: `https://pay.sovrpay.com`

---

## 📋 **API Overview**

The SOVR Open Banking Frontend provides a comprehensive set of APIs for currency exchange, payment processing, and bank integration. All APIs are designed with FAPI 2.0 compliance and bank-grade security standards.

### **API Design Principles**
- **RESTful**: Following REST architectural principles
- **FAPI 2.0 Compliant**: Bank-grade security standards
- **JSON-First**: All request/response payloads in JSON
- **Stateless**: Each request contains all necessary information
- **Versioned**: API versioning for backward compatibility

---

## 🔐 **Authentication & Authorization**

### **Authentication Methods**

| **Method** | **Use Case** | **Header Format** |
|------------|-------------|-------------------|
| **JWT Bearer Token** | User authentication | `Authorization: Bearer <jwt_token>` |
| **API Key** | Service-to-service | `X-API-Key: <api_key>` |
| **mTLS Certificate** | FAPI compliance | Client certificate in TLS handshake |

### **JWT Token Structure**

```json
{
  "header": {
    "alg": "RS256",
    "typ": "JWT",
    "kid": "sovr-frontend-2024"
  },
  "payload": {
    "iss": "https://pay.sovrpay.com",
    "sub": "user_12345",
    "aud": "sovr-api",
    "exp": 1703097600,
    "iat": 1703094000,
    "jti": "unique-token-id",
    "scope": "exchange:read payment:write"
  }
}
```

### **OAuth 2.1 Scopes**

| **Scope** | **Description** | **Endpoints** |
|-----------|----------------|---------------|
| `exchange:read` | Read exchange rates | `/api/exchange/*` (GET) |
| `exchange:convert` | Convert currencies | `/api/exchange/convert` (POST) |
| `payment:write` | Create payments | `/api/create-*-payment` (POST) |
| `bank:connect` | Bank account connection | OAuth flow endpoints |

---

## 💱 **Exchange API**

### **Get Current Exchange Rate**

Retrieves the current SOVR-to-USD exchange rate with volatility information.

#### **Endpoint**
```http
GET /api/exchange/rate
```

#### **Request Headers**
```http
Content-Type: application/json
Accept: application/json
X-API-Key: your-api-key
```

#### **Response**
```json
{
  "rate": 50.25,
  "timestamp": 1703094000000,
  "volatility": 0.0025,
  "trend": "up",
  "lastUpdate": "2024-12-20T10:00:00Z",
  "metadata": {
    "baseRate": 50.00,
    "variation": 0.005,
    "updateInterval": 30000
  }
}
```

#### **cURL Example**
```bash
curl -X GET "https://pay.sovrpay.com/api/exchange/rate" \
  -H "X-API-Key: your-api-key" \
  -H "Accept: application/json"
```

#### **TypeScript SDK Example**
```typescript
import { SOVRClient } from '@sovr/sdk';

const client = new SOVRClient({
  apiKey: 'your-api-key',
  baseUrl: 'https://pay.sovrpay.com'
});

const rate = await client.exchange.getCurrentRate();
console.log(`Current rate: 1 SOVR = $${rate.rate} USD`);
```

---

### **Convert SOVR to USD**

Converts a specified amount of SOVR to USD using the current exchange rate.

#### **Endpoint**
```http
POST /api/exchange/convert
```

#### **Request Headers**
```http
Content-Type: application/json
Accept: application/json
Authorization: Bearer <jwt_token>
```

#### **Request Body**
```json
{
  "sovrAmount": 100.5,
  "metadata": {
    "userId": "user_12345",
    "reference": "payment_ref_789"
  }
}
```

#### **Response**
```json
{
  "sovrAmount": 100.5,
  "usdAmount": 5025.00,
  "rate": 50.00,
  "timestamp": 1703094000000,
  "transactionId": "sovr_1703094000_abc123def",
  "fees": {
    "sovrFee": 0.0,
    "usdFee": 0.0,
    "total": 5025.00
  },
  "validity": {
    "expiresAt": "2024-12-20T10:05:00Z",
    "validFor": 300
  }
}
```

#### **cURL Example**
```bash
curl -X POST "https://pay.sovrpay.com/api/exchange/convert" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "sovrAmount": 100.5,
    "metadata": {
      "userId": "user_12345"
    }
  }'
```

#### **TypeScript SDK Example**
```typescript
const conversion = await client.exchange.convertSOVRToUSD(100.5, {
  userId: 'user_12345',
  reference: 'payment_ref_789'
});

console.log(`${conversion.sovrAmount} SOVR = $${conversion.usdAmount} USD`);
```

---

### **Get Exchange Rate History**

Retrieves historical exchange rate data for analysis and reporting.

#### **Endpoint**
```http
GET /api/exchange/history
```

#### **Query Parameters**
| **Parameter** | **Type** | **Required** | **Default** | **Description** |
|---------------|----------|-------------|-------------|-----------------|
| `hours` | number | No | 24 | Number of hours to retrieve |
| `interval` | string | No | "1h" | Data point interval (1h, 6h, 1d) |
| `format` | string | No | "json" | Response format (json, csv) |

#### **Response**
```json
{
  "timeRange": {
    "from": "2024-12-19T10:00:00Z",
    "to": "2024-12-20T10:00:00Z",
    "hours": 24
  },
  "dataPoints": [
    {
      "timestamp": 1703007600000,
      "rate": 49.95,
      "volume": 1250.50,
      "volatility": 0.0015
    },
    {
      "timestamp": 1703011200000,
      "rate": 50.12,
      "volume": 890.25,
      "volatility": 0.0020
    }
  ],
  "summary": {
    "average": 50.03,
    "min": 49.85,
    "max": 50.25,
    "trend": "stable"
  }
}
```

#### **cURL Example**
```bash
curl -X GET "https://pay.sovrpay.com/api/exchange/history?hours=24&interval=1h" \
  -H "X-API-Key: your-api-key" \
  -H "Accept: application/json"
```

---

## 💳 **Payment API**

### **Create Live Payment**

Creates a payment intent for processing SOVR payments through Stripe.

#### **Endpoint**
```http
POST /api/create-live-payment
```

#### **Request Headers**
```http
Content-Type: application/json
Accept: application/json
Authorization: Bearer <jwt_token>
```

#### **Request Body**
```json
{
  "sovrAmount": 100,
  "customerEmail": "user@example.com",
  "customerName": "John Doe",
  "description": "SOVR Payment for Service XYZ",
  "metadata": {
    "orderId": "order_12345",
    "productId": "product_abc"
  },
  "options": {
    "savePaymentMethod": false,
    "automaticConfirmation": true
  }
}
```

#### **Response**
```json
{
  "paymentIntent": {
    "id": "pi_3ABC123DEF456GHI",
    "clientSecret": "pi_3ABC123DEF456GHI_secret_xyz",
    "amount": 502500,
    "currency": "usd",
    "status": "requires_payment_method",
    "metadata": {
      "sovr_amount": "100",
      "sovr_transaction_id": "sovr_1703094000_abc123def"
    }
  },
  "conversion": {
    "sovrAmount": 100,
    "usdAmount": 5025.00,
    "rate": 50.25,
    "transactionId": "sovr_1703094000_abc123def",
    "timestamp": 1703094000000
  },
  "expiresAt": "2024-12-20T10:15:00Z"
}
```

#### **cURL Example**
```bash
curl -X POST "https://pay.sovrpay.com/api/create-live-payment" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "sovrAmount": 100,
    "customerEmail": "user@example.com",
    "customerName": "John Doe",
    "description": "SOVR Payment for Service XYZ"
  }'
```

#### **TypeScript SDK Example**
```typescript
const payment = await client.payment.createLivePayment({
  sovrAmount: 100,
  customerEmail: 'user@example.com',
  customerName: 'John Doe',
  description: 'SOVR Payment for Service XYZ',
  metadata: {
    orderId: 'order_12345'
  }
});

console.log('Payment Intent ID:', payment.paymentIntent.id);
console.log('Client Secret:', payment.paymentIntent.clientSecret);
```

---

### **Get Payment Status**

Retrieves the status of a payment intent.

#### **Endpoint**
```http
GET /api/payment/{paymentIntentId}/status
```

#### **Path Parameters**
| **Parameter** | **Type** | **Required** | **Description** |
|---------------|----------|-------------|-----------------|
| `paymentIntentId` | string | Yes | Stripe Payment Intent ID |

#### **Response**
```json
{
  "paymentIntentId": "pi_3ABC123DEF456GHI",
  "status": "succeeded",
  "amount": 502500,
  "currency": "usd",
  "sovrDetails": {
    "originalAmount": 100,
    "exchangeRate": 50.25,
    "transactionId": "sovr_1703094000_abc123def"
  },
  "timeline": [
    {
      "event": "payment_intent.created",
      "timestamp": "2024-12-20T10:00:00Z"
    },
    {
      "event": "payment_intent.succeeded",
      "timestamp": "2024-12-20T10:02:30Z"
    }
  ]
}
```

---

## 🏦 **Bank Integration API**

### **Initialize OAuth Flow**

Starts the FAPI 2.0 compliant OAuth flow for bank account connection.

#### **Endpoint**
```http
POST /api/bank/oauth/initiate
```

#### **Request Body**
```json
{
  "bankId": "chase",
  "scopes": ["account_info", "payment_initiation"],
  "redirectUri": "https://pay.sovrpay.com/callback",
  "state": "secure-random-state-value",
  "metadata": {
    "userId": "user_12345",
    "sessionId": "session_abc123"
  }
}
```

#### **Response**
```json
{
  "authorizationUrl": "https://auth.bank.com/oauth/authorize?request=eyJ...",
  "state": "secure-random-state-value",
  "codeVerifier": "internal-pkce-verifier",
  "expiresAt": "2024-12-20T10:15:00Z",
  "requestId": "req_abc123def456"
}
```

---

### **OAuth Callback Handler**

Handles the OAuth callback from the bank's authorization server.

#### **Endpoint**
```http
POST /api/bank/oauth/callback
```

#### **Request Body**
```json
{
  "code": "authorization_code_from_bank",
  "state": "secure-random-state-value",
  "requestId": "req_abc123def456"
}
```

#### **Response**
```json
{
  "success": true,
  "accessToken": "encrypted_access_token",
  "refreshToken": "encrypted_refresh_token",
  "expiresAt": "2024-12-20T11:00:00Z",
  "bankConnection": {
    "bankId": "chase",
    "accountId": "acc_123456",
    "accountType": "checking",
    "lastFour": "1234",
    "connectionId": "conn_abc123def"
  }
}
```

---

## 🔔 **Webhook Events**

### **Event Types**

| **Event Type** | **Description** | **Payload** |
|---------------|----------------|-------------|
| `exchange.rate.updated` | Exchange rate changed | Rate data |
| `payment.succeeded` | Payment completed successfully | Payment details |
| `payment.failed` | Payment processing failed | Error details |
| `bank.connection.established` | Bank account connected | Connection info |
| `bank.connection.expired` | Bank connection expired | Renewal required |

### **Webhook Payload Structure**

```json
{
  "id": "evt_1234567890",
  "type": "payment.succeeded",
  "created": 1703094000,
  "livemode": true,
  "data": {
    "object": {
      "id": "pi_3ABC123DEF456GHI",
      "amount": 502500,
      "currency": "usd",
      "status": "succeeded",
      "metadata": {
        "sovr_amount": "100",
        "sovr_transaction_id": "sovr_1703094000_abc123def"
      }
    }
  }
}
```

### **Webhook Endpoint**
```http
POST /api/webhooks/stripe
POST /api/webhooks/bank
```

---

## 📊 **Analytics API**

### **Get Transaction Analytics**

Retrieves analytics data for transactions and exchange activities.

#### **Endpoint**
```http
GET /api/analytics/transactions
```

#### **Query Parameters**
| **Parameter** | **Type** | **Required** | **Default** | **Description** |
|---------------|----------|-------------|-------------|-----------------|
| `startDate` | string | No | -30d | Start date (ISO 8601) |
| `endDate` | string | No | now | End date (ISO 8601) |
| `groupBy` | string | No | "day" | Grouping interval |
| `metrics` | array | No | ["count", "volume"] | Metrics to include |

#### **Response**
```json
{
  "period": {
    "from": "2024-11-20T00:00:00Z",
    "to": "2024-12-20T00:00:00Z"
  },
  "metrics": {
    "totalTransactions": 1250,
    "totalVolume": {
      "sovr": 125000.50,
      "usd": 6250025.00
    },
    "averageAmount": {
      "sovr": 100.00,
      "usd": 5000.02
    }
  },
  "timeSeries": [
    {
      "date": "2024-12-19",
      "transactions": 45,
      "volume": {
        "sovr": 4500.25,
        "usd": 225012.50
      }
    }
  ]
}
```

---

## 🚨 **Error Handling**

### **Error Response Format**

All API errors follow a consistent format:

```json
{
  "error": {
    "code": "INVALID_AMOUNT",
    "message": "Amount must be greater than zero",
    "type": "validation_error",
    "param": "sovrAmount",
    "requestId": "req_abc123def456"
  },
  "timestamp": "2024-12-20T10:00:00Z"
}
```

### **HTTP Status Codes**

| **Status Code** | **Description** | **Usage** |
|----------------|----------------|-----------|
| `200` | OK | Successful request |
| `201` | Created | Resource created successfully |
| `400` | Bad Request | Invalid request parameters |
| `401` | Unauthorized | Authentication required |
| `403` | Forbidden | Insufficient permissions |
| `404` | Not Found | Resource not found |
| `422` | Unprocessable Entity | Validation errors |
| `429` | Too Many Requests | Rate limit exceeded |
| `500` | Internal Server Error | Server error |
| `503` | Service Unavailable | Service temporarily unavailable |

### **Error Codes Reference**

#### **Validation Errors (400)**
| **Code** | **Description** |
|----------|----------------|
| `INVALID_AMOUNT` | Amount is invalid or out of range |
| `INVALID_EMAIL` | Email format is invalid |
| `MISSING_PARAMETER` | Required parameter is missing |
| `INVALID_CURRENCY` | Unsupported currency specified |

#### **Authentication Errors (401)**
| **Code** | **Description** |
|----------|----------------|
| `INVALID_TOKEN` | JWT token is invalid or expired |
| `MISSING_API_KEY` | API key is required |
| `TOKEN_EXPIRED` | Access token has expired |

#### **Authorization Errors (403)**
| **Code** | **Description** |
|----------|----------------|
| `INSUFFICIENT_SCOPE` | Token lacks required scope |
| `ACCOUNT_SUSPENDED` | User account is suspended |
| `FEATURE_DISABLED` | Feature is disabled for account |

#### **Business Logic Errors (422)**
| **Code** | **Description** |
|----------|----------------|
| `EXCHANGE_RATE_EXPIRED` | Exchange rate quote has expired |
| `PAYMENT_ALREADY_PROCESSED` | Payment has already been processed |
| `BANK_CONNECTION_REQUIRED` | Bank connection is required |

---

## 📏 **Rate Limiting**

### **Rate Limit Headers**

All API responses include rate limiting information:

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1703097600
X-RateLimit-Window: 3600
```

### **Rate Limit Tiers**

| **Endpoint Category** | **Requests per Hour** | **Burst Limit** |
|----------------------|----------------------|-----------------|
| **Exchange Rates** | 1000 | 100 per minute |
| **Conversions** | 500 | 50 per minute |
| **Payments** | 100 | 10 per minute |
| **Bank Integration** | 50 | 5 per minute |
| **Analytics** | 200 | 20 per minute |

### **Rate Limit Exceeded Response**

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Try again in 60 seconds.",
    "type": "rate_limit_error",
    "retryAfter": 60
  },
  "timestamp": "2024-12-20T10:00:00Z"
}
```

---

## 🔧 **SDK & Integration Examples**

### **TypeScript/JavaScript SDK**

#### **Installation**
```bash
npm install @sovr/frontend-sdk
```

#### **Initialization**
```typescript
import { SOVRClient } from '@sovr/frontend-sdk';

const client = new SOVRClient({
  apiKey: process.env.SOVR_API_KEY,
  baseUrl: 'https://pay.sovrpay.com',
  version: 'v1',
  timeout: 10000,
  retries: 3
});
```

#### **Exchange Operations**
```typescript
// Get current rate
const rate = await client.exchange.getCurrentRate();

// Convert SOVR to USD
const conversion = await client.exchange.convertSOVRToUSD(100.5);

// Get rate history
const history = await client.exchange.getHistory({
  hours: 24,
  interval: '1h'
});
```

#### **Payment Operations**
```typescript
// Create payment
const payment = await client.payment.createLivePayment({
  sovrAmount: 100,
  customerEmail: 'user@example.com',
  customerName: 'John Doe'
});

// Check payment status
const status = await client.payment.getStatus(payment.paymentIntent.id);
```

### **Python SDK**

#### **Installation**
```bash
pip install sovr-frontend-sdk
```

#### **Usage Example**
```python
from sovr_sdk import SOVRClient

client = SOVRClient(
    api_key=os.environ['SOVR_API_KEY'],
    base_url='https://pay.sovrpay.com'
)

# Get exchange rate
rate = client.exchange.get_current_rate()
print(f"Current rate: 1 SOVR = ${rate['rate']} USD")

# Convert SOVR to USD
conversion = client.exchange.convert_sovr_to_usd(100.5)
print(f"{conversion['sovrAmount']} SOVR = ${conversion['usdAmount']} USD")
```

### **cURL Examples**

#### **Get Exchange Rate with Authentication**
```bash
#!/bin/bash
API_KEY="your-api-key-here"
BASE_URL="https://pay.sovrpay.com"

curl -X GET "${BASE_URL}/api/exchange/rate" \
  -H "X-API-Key: ${API_KEY}" \
  -H "Accept: application/json" \
  | jq '.'
```

#### **Create Payment with Error Handling**
```bash
#!/bin/bash
JWT_TOKEN="your-jwt-token-here"
BASE_URL="https://pay.sovrpay.com"

RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" \
  -X POST "${BASE_URL}/api/create-live-payment" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "sovrAmount": 100,
    "customerEmail": "user@example.com",
    "customerName": "John Doe"
  }')

HTTP_CODE=$(echo $RESPONSE | grep -o "HTTPSTATUS:[0-9]*" | cut -d: -f2)
BODY=$(echo $RESPONSE | sed "s/HTTPSTATUS:[0-9]*//")

if [ $HTTP_CODE -eq 200 ] || [ $HTTP_CODE -eq 201 ]; then
  echo "Success: $BODY"
else
  echo "Error (HTTP $HTTP_CODE): $BODY"
fi
```

---

## 🔍 **Testing & Development**

### **Sandbox Environment**

#### **Base URLs**
- **Sandbox**: `https://sandbox.sovrpay.com`
- **Development**: `http://localhost:3000`

#### **Test API Keys**
```bash
# Sandbox API Key
SOVR_API_KEY_SANDBOX=sk_test_123abc456def789ghi

# Development API Key
SOVR_API_KEY_DEV=sk_dev_local_testing_key
```

### **Test Data**

#### **Test SOVR Amounts**
```json
{
  "valid_amounts": [1, 10.50, 100, 1000.123456],
  "invalid_amounts": [0, -10, 1000001, "invalid"],
  "edge_cases": [0.000001, 999999.999999]
}
```

#### **Test Bank Connections**
```json
{
  "test_banks": [
    {
      "id": "test_bank_success",
      "name": "Test Bank (Always Success)",
      "oauth_url": "https://sandbox.testbank.com/oauth"
    },
    {
      "id": "test_bank_failure",
      "name": "Test Bank (Always Failure)",
      "oauth_url": "https://sandbox.testbank.com/oauth/fail"
    }
  ]
}
```

### **Postman Collection**

A complete Postman collection is available for testing:

```json
{
  "info": {
    "name": "SOVR Frontend API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/"
  },
  "auth": {
    "type": "bearer",
    "bearer": [
      {
        "key": "token",
        "value": "{{jwt_token}}",
        "type": "string"
      }
    ]
  },
  "variable": [
    {
      "key": "base_url",
      "value": "https://pay.sovrpay.com"
    },
    {
      "key": "api_key",
      "value": "your-api-key"
    }
  ]
}
```

---

## 📖 **OpenAPI 3.1 Specification**

### **Complete OpenAPI Spec**

```yaml
openapi: 3.1.0
info:
  title: SOVR Open Banking Frontend API
  description: FAPI 2.0 compliant API for SOVR currency exchange and payment processing
  version: 1.0.0
  contact:
    name: SOVR API Support
    email: api-support@sovrpay.com
    url: https://docs.sovrpay.com
  license:
    name: Proprietary
    url: https://sovrpay.com/license

servers:
  - url: https://pay.sovrpay.com
    description: Production server
  - url: https://sandbox.sovrpay.com
    description: Sandbox server

paths:
  /api/exchange/rate:
    get:
      summary: Get current exchange rate
      operationId: getCurrentRate
      tags:
        - Exchange
      security:
        - ApiKeyAuth: []
      responses:
        '200':
          description: Current exchange rate
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ExchangeRate'
        '429':
          $ref: '#/components/responses/RateLimitExceeded'

  /api/exchange/convert:
    post:
      summary: Convert SOVR to USD
      operationId: convertSOVRToUSD
      tags:
        - Exchange
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ConversionRequest'
      responses:
        '200':
          description: Conversion result
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ConversionResult'

components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
    ApiKeyAuth:
      type: apiKey
      in: header
      name: X-API-Key

  schemas:
    ExchangeRate:
      type: object
      properties:
        rate:
          type: number
          format: float
          example: 50.25
        timestamp:
          type: integer
          format: int64
          example: 1703094000000
        volatility:
          type: number
          format: float
          example: 0.0025

    ConversionRequest:
      type: object
      required:
        - sovrAmount
      properties:
        sovrAmount:
          type: number
          format: float
          minimum: 0.000001
          maximum: 1000000
          example: 100.5

    ConversionResult:
      type: object
      properties:
        sovrAmount:
          type: number
          format: float
          example: 100.5
        usdAmount:
          type: number
          format: float
          example: 5025.00
        rate:
          type: number
          format: float
          example: 50.00
        timestamp:
          type: integer
          format: int64
          example: 1703094000000
        transactionId:
          type: string
          example: "sovr_1703094000_abc123def"

  responses:
    RateLimitExceeded:
      description: Rate limit exceeded
      headers:
        X-RateLimit-Limit:
          schema:
            type: integer
        X-RateLimit-Remaining:
          schema:
            type: integer
        X-RateLimit-Reset:
          schema:
            type: integer
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
```

---

## 📞 **Support & Resources**

### **API Support**
- **Email**: api-support@sovrpay.com
- **Documentation**: https://docs.sovrpay.com
- **Status Page**: https://status.sovrpay.com
- **Developer Forum**: https://community.sovrpay.com

### **SDKs & Libraries**
- **TypeScript/JavaScript**: [@sovr/frontend-sdk](https://npmjs.com/package/@sovr/frontend-sdk)
- **Python**: [sovr-frontend-sdk](https://pypi.org/project/sovr-frontend-sdk/)
- **Go**: [github.com/sovr/frontend-sdk-go](https://github.com/sovr/frontend-sdk-go)

### **Tools & Resources**
- **Postman Collection**: [Download](https://docs.sovrpay.com/postman)
- **OpenAPI Spec**: [Download](https://pay.sovrpay.com/openapi.yaml)
- **Code Examples**: [GitHub Repository](https://github.com/sovr/api-examples)

---

*This API reference provides comprehensive documentation for integrating with the SOVR Open Banking Frontend. For additional support or questions, please contact our API support team.*

**Document Version**: 1.0.0  
**Last Updated**: December 2024  
**Next Review**: March 2025
