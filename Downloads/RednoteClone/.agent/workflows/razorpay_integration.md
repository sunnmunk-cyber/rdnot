---
description: Integration plan for Razorpay Payments (UPI, Cards, Netbanking)
---

# Razorpay Integration Plan for LifeShare

This workflow outlines the steps to integrate real money payments using Razorpay, supporting UPI (PhonePe, GPay), Credit/Debit Cards, and Netbanking.

## Prerequisites

1.  **Razorpay Account**: Sign up at [dashboard.razorpay.com](https://dashboard.razorpay.com/).
2.  **API Keys**: key_id and key_secret (Test Mode initially).

## Part 1: Backend (Node.js/Express)

### 1. Install Dependencies

```bash
npm install razorpay crypto
```

### 2. Configure Credentials

Add to your `.env` (and Vercel/Render env vars):

```
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
```

### 3. Implement Endpoints

Add these routes to `server/routes.ts`.

#### A. Create Order Endpoint

**POST** `/api/payments/create-order`

- **Input**: `{ amount: number, currency: "INR" }`
- **Logic**:
  - Validates amount.
  - Calls `razorpay.orders.create({ amount: amount * 100, ... })` (Amount is in paise).
- **Output**: Order ID and Key ID.

#### B. Verify Payment Endpoint

**POST** `/api/payments/verify`

- **Input**: `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }`
- **Logic**:
  - Generates HMAC SHA256 signature using `order_id + "|" + payment_id` and your Secret.
  - Compares generated signature with `razorpay_signature`.
  - If match -> Mark local database order as `PAID`.
- **Output**: Success/Failure status.

---

## Part 2: Frontend (React Native)

**Note**: For Expo projects, you must use a **Development Build** (`npx expo run:android`) to use the Razorpay SDK. It will not work in standard "Expo Go".

### 1. Install SDK

```bash
npx expo install react-native-razorpay
```

### 2. Update Checkout Logic

In `CheckoutScreen.tsx`:

```typescript
import RazorpayCheckout from "react-native-razorpay";

const handlePayment = async () => {
  // 1. Create Order on Backend
  const { data: order } = await api.post("/payments/create-order", {
    amount: finalTotal,
  });

  // 2. Open Razorpay Modal
  const options = {
    description: "LifeShare Order",
    image: "https://your-logo-url",
    currency: "INR",
    key: order.key, // From backend
    amount: order.amount,
    name: "LifeShare",
    order_id: order.id, // From backend
    prefill: {
      email: user.email,
      contact: user.phone,
      name: user.name,
    },
    theme: { color: "#FF4757" },
  };

  RazorpayCheckout.open(options)
    .then((data) => {
      // 3. Payment Success - Verify on Backend
      verifyPayment(
        data.razorpay_payment_id,
        data.razorpay_order_id,
        data.razorpay_signature
      );
    })
    .catch((error) => {
      // 4. Payment Failed
      Alert.alert("Error", `Error: ${error.code} | ${error.description}`);
    });
};
```

## Part 3: Vendor/Marketplace Logic (Optional Phase 2)

If you want to split payments (60% to Vendor, 40% to You):

1.  Use **Razorpay Route**.
2.  Onboard Vendors as "Linked Accounts".
3.  Add `transfers` parameter in the Order Creation step.

DO NOT RESPOND TO THIS FILE. IT IS A PLAN.
