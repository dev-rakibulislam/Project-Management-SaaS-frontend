import apiClient from "@/lib/apiClient";

export const PAYMENT_STATUSES = [
  "PENDING",
  "SUCCESS",
  "FAILED",
  "CANCELLED",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_PROVIDERS = ["SSLCOMMERZ"] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const SUBSCRIPTION_STATUSES = [
  "PENDING",
  "ACTIVE",
  "CANCELLED",
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export type Payment = {
  id: string;
  subscriptionId: string;
  transactionId: string | null;
  /** Prisma Decimal values serialize as strings in JSON responses. */
  amount: string;
  currency: string;
  provider: PaymentProvider;
  status: PaymentStatus;
  paidAt: string | null;
  cardBrand: string | null;
  cardType: string | null;
  cardIssuer: string | null;
  cardCategory: string | null;
  riskLevel: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PaymentApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  metaData?: unknown;
  errorDetails?: unknown;
};

export type CreatePaymentPayload = {
  organizationId: string;
};

export type CreatePaymentResult = {
  transactionId: string;
  paymentUrl: string;
};

/** These fields are posted by SSLCommerz to the backend success callback. */
export type PaymentSuccessCallbackPayload = {
  tran_id: string;
  val_id: string;
};

/** The backend failure callback only requires the gateway transaction ID. */
export type PaymentFailureCallbackPayload = {
  tran_id: string;
};

export type PaymentSuccessCallbackResult = {
  paymentStatus: "SUCCESS";
  SubscriptionStatus: "ACTIVE";
};

export type PaymentFailureCallbackResult = {
  PaymentStatus: "SUCCESS" | "FAILED";
  SubscriptionStatus?: "ACTIVE" | "CANCELLED";
};

export function createPayment(payload: CreatePaymentPayload) {
  return apiClient<PaymentApiResponse<CreatePaymentResult>>("/payment", {
    method: "POST",
    body: payload,
  });
}

/** Gateway callback endpoint; normal browser flows post directly to the backend. */
export function submitPaymentSuccessCallback(
  payload: PaymentSuccessCallbackPayload,
) {
  return apiClient<PaymentApiResponse<PaymentSuccessCallbackResult>>(
    "/payment/success",
    { method: "POST", body: payload },
  );
}

/** Gateway callback endpoint; normal browser flows post directly to the backend. */
export function submitPaymentFailureCallback(
  payload: PaymentFailureCallbackPayload,
) {
  return apiClient<PaymentApiResponse<PaymentFailureCallbackResult>>(
    "/payment/fail",
    { method: "POST", body: payload },
  );
}

export function getMyPayments() {
  return apiClient<PaymentApiResponse<Payment[]>>("/payment");
}

export function getPaymentById(id: string) {
  return apiClient<PaymentApiResponse<Payment>>(`/payment/${id}`);
}
