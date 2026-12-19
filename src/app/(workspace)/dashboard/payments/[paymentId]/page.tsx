"use client";

import { ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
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
import { usePayment } from "@/hooks";
import { cn } from "@/lib/utils";

function getErrorMessage(error: unknown) {
  const value = error as {
    response?: { _data?: { message?: string } };
    message?: string;
  };
  return value.response?._data?.message ?? value.message ?? "Please try again.";
}

function Status({ status }: { status: PaymentStatus }) {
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
      {status.toLowerCase()}
    </span>
  );
}

function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium uppercase text-foreground/70">
        {label}
      </dt>
      <dd className="break-words text-sm">{children}</dd>
    </div>
  );
}

export default function PaymentDetailsPage() {
  const { paymentId } = useParams<{ paymentId: string }>();
  const paymentQuery = usePayment(paymentId);
  const payment = paymentQuery.data?.data;

  if (paymentQuery.isLoading) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (paymentQuery.isError) {
    return (
      <Card className="mx-auto max-w-3xl">
        <CardContent className="p-6">
          <p className="font-medium">Could not load payment details</p>
          <p className="mt-1 text-sm text-foreground/70">
            {getErrorMessage(paymentQuery.error)}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="outline"
              render={<Link href="/dashboard/payments" />}
            >
              <ArrowLeft /> Payment history
            </Button>
            <Button
              variant="outline"
              onClick={() => void paymentQuery.refetch()}
              disabled={paymentQuery.isFetching}
            >
              <RefreshCw /> Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!payment) {
    return (
      <Card className="mx-auto max-w-3xl">
        <CardContent className="p-6">
          <p className="font-medium">Payment not found</p>
          <p className="mt-1 text-sm text-foreground/70">
            This payment may have been removed or may not be available to your
            account.
          </p>
          <Button
            className="mt-4"
            variant="outline"
            render={<Link href="/dashboard/payments" />}
          >
            <ArrowLeft /> Payment history
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2"
        render={<Link href="/dashboard/payments" />}
      >
        <ArrowLeft /> Payment history
      </Button>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>Payment details</CardTitle>
              <CardDescription className="mt-1 break-all">
                {payment.transactionId ?? payment.id}
              </CardDescription>
            </div>
            <Status status={payment.status} />
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <Detail label="Amount">
              {payment.amount} {payment.currency}
            </Detail>
            <Detail label="Provider">{payment.provider}</Detail>
            <Detail label="Subscription ID">{payment.subscriptionId}</Detail>
            <Detail label="Transaction ID">
              {payment.transactionId ?? "Not provided"}
            </Detail>
            <Detail label="Paid at">
              {payment.paidAt
                ? new Date(payment.paidAt).toLocaleString()
                : "Not paid"}
            </Detail>
            <Detail label="Created">
              {new Date(payment.createdAt).toLocaleString()}
            </Detail>
            <Detail label="Last updated">
              {new Date(payment.updatedAt).toLocaleString()}
            </Detail>
            {payment.cardBrand ? (
              <Detail label="Card brand">{payment.cardBrand}</Detail>
            ) : null}
            {payment.cardType ? (
              <Detail label="Card type">{payment.cardType}</Detail>
            ) : null}
            {payment.cardIssuer ? (
              <Detail label="Card issuer">{payment.cardIssuer}</Detail>
            ) : null}
            {payment.cardCategory ? (
              <Detail label="Card category">{payment.cardCategory}</Detail>
            ) : null}
            {payment.riskLevel ? (
              <Detail label="Risk level">{payment.riskLevel}</Detail>
            ) : null}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
