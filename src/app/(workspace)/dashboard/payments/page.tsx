"use client";

import { ArrowUpRight, Building2, CreditCard, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { PaymentStatus } from "@/api/payment.api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useActiveOrganizationId,
  useCreatePayment,
  useGetMe,
  useMyPayments,
  useOrganization,
} from "@/hooks";
import { cn } from "@/lib/utils";

function getErrorMessage(error: unknown) {
  const value = error as {
    response?: { _data?: { message?: string } };
    message?: string;
  };
  return value.response?._data?.message ?? value.message ?? "Please try again.";
}

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
        status === "SUCCESS" && "bg-emerald-500/10 text-emerald-700",
        status === "PENDING" && "bg-amber-500/10 text-amber-700",
        status === "FAILED" && "bg-destructive/10 text-destructive",
        status === "CANCELLED" && "bg-muted text-foreground/70",
      )}
    >
      {status.toLowerCase().replaceAll("_", " ")}
    </span>
  );
}

function PaymentListSkeleton() {
  return (
    <div className="space-y-3">
      {["payment-1", "payment-2", "payment-3"].map((key) => (
        <div
          key={key}
          className="flex items-center justify-between rounded-lg border p-4"
        >
          <div className="space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-6 w-20" />
        </div>
      ))}
    </div>
  );
}

export default function PaymentsPage() {
  const { activeOrganizationId } = useActiveOrganizationId();
  const organizationQuery = useOrganization(activeOrganizationId ?? "");
  const paymentsQuery = useMyPayments();
  const meQuery = useGetMe();
  const [requestError, setRequestError] = useState<string | null>(null);
  const createPayment = useCreatePayment({ redirectOnSuccess: true });

  const organization = organizationQuery.data?.data;
  const currentUserId = meQuery.data?.data?.id;
  const canInitiate = Boolean(
    organization?.id &&
      organization.ownerId &&
      currentUserId === organization.ownerId,
  );

  const startPayment = () => {
    if (!organization?.id || createPayment.isPending) return;
    setRequestError(null);
    createPayment.mutate(
      { organizationId: organization.id },
      {
        onError: (error) => setRequestError(getErrorMessage(error)),
      },
    );
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Payments</h2>
          <p className="mt-1 text-sm text-foreground/70">
            Start a payment for the selected organization and review completed
            payments.
          </p>
        </div>
        <Button
          type="button"
          onClick={startPayment}
          disabled={
            !canInitiate ||
            createPayment.isPending ||
            organizationQuery.isLoading
          }
        >
          <CreditCard />
          {createPayment.isPending
            ? "Connecting to payment…"
            : "Pay for organization"}
          {!createPayment.isPending ? <ArrowUpRight /> : null}
        </Button>
      </div>

      {activeOrganizationId ? (
        organizationQuery.isLoading ? (
          <Skeleton className="h-20 w-full" />
        ) : organizationQuery.isError ? (
          <Card>
            <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">
                  Could not load the selected organization
                </p>
                <p className="mt-1 text-sm text-foreground/70">
                  {getErrorMessage(organizationQuery.error)}
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => void organizationQuery.refetch()}
              >
                <RefreshCw /> Retry
              </Button>
            </CardContent>
          </Card>
        ) : organization ? (
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <span className="flex size-10 items-center justify-center rounded-lg bg-muted">
                <Building2 className="size-5 text-foreground/70" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-foreground/70">
                  Selected organization
                </p>
                <p className="truncate font-medium">{organization.name}</p>
              </div>
              {canInitiate ? (
                <span className="ml-auto rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  Owner
                </span>
              ) : null}
            </CardContent>
          </Card>
        ) : null
      ) : (
        <Card>
          <CardContent className="p-6">
            <p className="font-medium">Select an organization first</p>
            <p className="mt-1 text-sm text-foreground/70">
              Payment initiation requires an organization you own.
            </p>
            <Button
              className="mt-4"
              render={<Link href="/dashboard/organizations" />}
            >
              Choose organization
            </Button>
          </CardContent>
        </Card>
      )}

      {activeOrganizationId &&
      !organizationQuery.isLoading &&
      organization &&
      !canInitiate ? (
        <p className="text-sm text-foreground/70">
          Only the organization owner can initiate payment. Payment history
          below shows your completed payments.
        </p>
      ) : null}

      {requestError ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/5 p-4"
        >
          <p className="text-sm font-medium">Payment could not be started</p>
          <p className="mt-1 text-sm text-foreground/70">{requestError}</p>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Payment history</CardTitle>
          <CardDescription>
            The backend returns completed payments associated with organizations
            you own.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {paymentsQuery.isLoading ? (
            <PaymentListSkeleton />
          ) : paymentsQuery.isError ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="font-medium">Could not load payment history</p>
              <p className="mt-1 text-sm text-foreground/70">
                {getErrorMessage(paymentsQuery.error)}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                disabled={paymentsQuery.isFetching}
                onClick={() => void paymentsQuery.refetch()}
              >
                {paymentsQuery.isFetching ? "Retrying…" : "Try again"}
              </Button>
            </div>
          ) : (paymentsQuery.data?.data.length ?? 0) === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <CreditCard className="mx-auto size-8 text-foreground/70" />
              <h3 className="mt-3 font-medium">No completed payments yet</h3>
              <p className="mt-1 text-sm text-foreground/70">
                Completed payments returned by the backend will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="border-b bg-muted/40 text-xs text-foreground/70">
                  <tr>
                    <th className="px-4 py-3 font-medium">Payment</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Paid</th>
                    <th className="px-4 py-3">
                      <span className="sr-only">Action</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {paymentsQuery.data?.data.map((payment) => (
                    <tr key={payment.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium">
                          {payment.transactionId ?? payment.id}
                        </p>
                        <p className="mt-1 text-xs text-foreground/70">
                          {payment.provider}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        {payment.amount} {payment.currency}
                      </td>
                      <td className="px-4 py-3">
                        <PaymentStatusBadge status={payment.status} />
                      </td>
                      <td className="px-4 py-3">
                        {payment.paidAt
                          ? new Date(payment.paidAt).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          render={
                            <Link href={`/dashboard/payments/${payment.id}`} />
                          }
                        >
                          Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
