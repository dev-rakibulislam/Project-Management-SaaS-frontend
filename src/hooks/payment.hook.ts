import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type CreatePaymentPayload,
  createPayment,
  getMyPayments,
  getPaymentById,
  type PaymentFailureCallbackPayload,
  type PaymentSuccessCallbackPayload,
  submitPaymentFailureCallback,
  submitPaymentSuccessCallback,
} from "@/api/payment.api";

export const paymentQueryKeys = {
  all: ["payments"] as const,
  lists: () => [...paymentQueryKeys.all, "list"] as const,
  myPayments: () => [...paymentQueryKeys.lists(), "me"] as const,
  details: () => [...paymentQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...paymentQueryKeys.details(), id] as const,
};

export function useMyPayments() {
  return useQuery({
    queryKey: paymentQueryKeys.myPayments(),
    queryFn: getMyPayments,
    retry: false,
  });
}

export function usePayment(id: string) {
  return useQuery({
    queryKey: paymentQueryKeys.detail(id),
    queryFn: () => getPaymentById(id),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useCreatePayment(
  options: { redirectOnSuccess?: boolean } = {},
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePaymentPayload) => createPayment(payload),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({
        queryKey: paymentQueryKeys.myPayments(),
      });
      if (options.redirectOnSuccess && typeof window !== "undefined") {
        window.location.assign(result.data.paymentUrl);
      }
    },
  });
}

/** Exposes the backend's verified gateway success callback for callback flows. */
export function useSubmitPaymentSuccessCallback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PaymentSuccessCallbackPayload) =>
      submitPaymentSuccessCallback(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: paymentQueryKeys.all });
    },
  });
}

/** Exposes the backend's gateway-verified failure callback for callback flows. */
export function useSubmitPaymentFailureCallback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PaymentFailureCallbackPayload) =>
      submitPaymentFailureCallback(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: paymentQueryKeys.all });
    },
  });
}
