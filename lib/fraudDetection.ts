// lib/fraudDetection.ts
// Intelligent COD (Cash on Delivery) Fraud Detection Engine for Bangladeshi E-Commerce

export interface FraudAnalysisResult {
  score: number; // 0 to 100
  level: 'low' | 'medium' | 'high';
  flags: string[];
  recommendation: string;
}

export interface OrderFraudInput {
  phone: string;
  total: number;
  paymentMethod: string;
  addressLine1: string;
  city: string;
  district: string;
  pastOrdersCount?: number;
  pastCancelledCount?: number;
  pendingOrdersCount?: number;
}

/**
 * Validates Bangladeshi 11-digit mobile operators:
 * Grameenphone/Skitto: 013, 017
 * Banglalink: 014, 019
 * Teletalk: 015
 * Robi/Airtel: 016, 018
 */
export function isValidBDPhone(phone: string): boolean {
  const cleanPhone = phone.replace(/\D/g, '');
  const bdNumber = cleanPhone.startsWith('880') ? cleanPhone.slice(2) : cleanPhone;
  return /^(01[3-9]\d{8})$/.test(bdNumber);
}

export function assessCODFraudRisk(input: OrderFraudInput): FraudAnalysisResult {
  let score = 0;
  const flags: string[] = [];

  const cleanPhone = input.phone.replace(/\D/g, '');
  const isBD = isValidBDPhone(input.phone);

  // 1. Phone number structure check
  if (!isBD) {
    score += 45;
    flags.push('Invalid Bangladeshi mobile operator prefix or incorrect phone length');
  }

  // 2. High-Value COD Check (High liability for doorstep refusal)
  if (input.paymentMethod === 'cod') {
    if (input.total > 7000) {
      score += 35;
      flags.push('Very high COD order value (> ৳7,000)');
    } else if (input.total > 4500) {
      score += 20;
      flags.push('High COD order value (> ৳4,500)');
    }
  }

  // 3. Address completeness check
  const addr = (input.addressLine1 || '').trim();
  if (addr.length < 8) {
    score += 20;
    flags.push('Suspiciously short delivery address');
  }

  if (!input.district || input.district.trim().length < 2) {
    score += 15;
    flags.push('Missing or unverified delivery district');
  }

  // 4. Repeated pending orders without confirmation
  if (input.pendingOrdersCount && input.pendingOrdersCount >= 2) {
    score += 30;
    flags.push(`${input.pendingOrdersCount} existing pending orders found under same phone`);
  }

  // 5. Past cancellation or return history
  if (input.pastCancelledCount && input.pastCancelledCount > 0) {
    score += 35;
    flags.push(`Customer has ${input.pastCancelledCount} previously cancelled/returned order(s)`);
  }

  // Positive trust score for repeat customers
  if (input.pastOrdersCount && input.pastOrdersCount >= 2 && (!input.pastCancelledCount || input.pastCancelledCount === 0)) {
    score = Math.max(0, score - 25);
    flags.push('Verified returning customer with successful order history');
  }

  // Cap score between 0 and 100
  score = Math.min(100, Math.max(0, score));

  let level: 'low' | 'medium' | 'high' = 'low';
  let recommendation = 'Safe to dispatch. Verified order profile.';

  if (score >= 60) {
    level = 'high';
    recommendation =
      'High Risk! Require manual phone confirmation or request ৳150-৳200 delivery advance via bKash/Nagad before shipment.';
  } else if (score >= 25) {
    level = 'medium';
    recommendation =
      'Moderate Risk: Call customer to re-confirm address details and parcel receipt readiness.';
  }

  return {
    score,
    level,
    flags,
    recommendation,
  };
}
