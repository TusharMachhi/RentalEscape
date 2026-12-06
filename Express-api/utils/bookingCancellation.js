const DAY_MS = 24 * 60 * 60 * 1000;

export const cancellationPolicyDetails = {
  flexible: {
    label: "Flexible",
    description: "Full refund when cancelled at least 24 hours before check-in.",
  },
  moderate: {
    label: "Moderate",
    description:
      "Full refund 5 or more days before check-in; 50% refund from 24 hours to 5 days before check-in.",
  },
  strict: {
    label: "Strict",
    description:
      "50% refund when cancelled 7 or more days before check-in; no refund within 7 days.",
  },
};

export function calculateCancellationRefund(
  { checkIn, cancellationPolicy = "moderate", pricing },
  amountPaid = 0,
  now = new Date(),
) {
  const daysBeforeCheckIn = (new Date(checkIn).getTime() - now.getTime()) / DAY_MS;
  let refundRate = 0;

  if (cancellationPolicy === "flexible" && daysBeforeCheckIn >= 1) {
    refundRate = 1;
  } else if (cancellationPolicy === "moderate") {
    if (daysBeforeCheckIn >= 5) refundRate = 1;
    else if (daysBeforeCheckIn >= 1) refundRate = 0.5;
  } else if (cancellationPolicy === "strict" && daysBeforeCheckIn >= 7) {
    refundRate = 0.5;
  }

  const paid = Math.max(0, Number(amountPaid) || 0);
  const refundAmount = Math.round((paid * refundRate + Number.EPSILON) * 100) / 100;
  return {
    cancellationPolicy,
    policy: cancellationPolicyDetails[cancellationPolicy] || cancellationPolicyDetails.moderate,
    refundRate,
    refundAmount,
    nonRefundableAmount: Math.round((paid - refundAmount + Number.EPSILON) * 100) / 100,
    currency: pricing?.currency || "INR",
  };
}
