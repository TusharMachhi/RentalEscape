import { dashboardRepo } from "../repositories/dashboard.repo.js";

const statusMap = (rows) =>
  Object.fromEntries(rows.map(({ _id, count }) => [_id ?? "unknown", count]));
const rangeFor = (query) => {
  const to = query.to ? new Date(`${query.to}T00:00:00.000Z`) : new Date();
  if (query.to) to.setUTCDate(to.getUTCDate() + 1);
  const from = query.from
    ? new Date(`${query.from}T00:00:00.000Z`)
    : new Date(to.getTime() - 30 * 86400000);
  const days = Math.max(1, Math.ceil((to - from) / 86400000));
  return {
    from,
    to,
    previousFrom: new Date(from.getTime() - days * 86400000),
    previousTo: from,
  };
};
const rounded = (n) => Math.round((n || 0) * 100) / 100;
export const revenueSummary = (rows) =>
  rows.reduce((a, r) => {
    const key =
      (typeof r._id === "string" ? r._id : r._id?.currency) || "unknown";
    a[key] = (a[key] || 0) + (r.amount || 0);
    return a;
  }, {});

export const dashboardService = {
  adminOverview: async (query) => {
    const { from, to } = rangeFor(query);
    const [
      users,
      hosts,
      newUsers,
      newHosts,
      properties,
      propertyStatuses,
      bookings,
      statuses,
      metrics,
      paid,
      refunds,
      failedPayments,
    ] = await Promise.all([
      dashboardRepo.countUsers(),
      dashboardRepo.countHosts(),
      dashboardRepo.countUsers({ createdAt: { $gte: from, $lt: to } }),
      dashboardRepo.countHosts({ createdAt: { $gte: from, $lt: to } }),
      dashboardRepo.countProperties(),
      dashboardRepo.propertyStatuses(),
      dashboardRepo.countBookings(),
      dashboardRepo.bookingStatuses(),
      dashboardRepo.bookingMetrics(null, from, to),
      dashboardRepo.grossTotals(null, from, to),
      dashboardRepo.countPayments({
        status: { $in: ["refunded", "partially_refunded"] },
        refundedAt: { $gte: from, $lt: to },
      }),
      dashboardRepo.failedPayments(from, to),
    ]);
    return {
      period: { from, to },
      users: { total: users, hosts, newUsers, newHosts },
      properties: {
        total: properties,
        byStatus: statusMap(propertyStatuses),
        published:
          propertyStatuses.find((x) => x._id === "approved")?.count || 0,
        pendingApproval:
          propertyStatuses.find((x) => x._id === "pending")?.count || 0,
      },
      bookings: {
        total: bookings,
        byStatus: statusMap(statuses),
        upcoming: metrics.upcoming,
        completed: metrics.completed,
      },
      finance: {
        grossBookingValueByCurrency: metrics.grossBookingValueByCurrency,
        paidPaymentAmountsByCurrency: revenueSummary(paid),
        commission: null,
        netPlatformRevenue: null,
        refundAmounts: null,
        refundPaymentCount: refunds,
        pendingPayouts: null,
        explanation:
          "Commission, refund amount, and payout records are not modeled.",
      },
      alerts: { failedPayments },
    };
  },
  revenue: async (hostId, query) => {
    const range = rangeFor(query),
      unit = query.groupBy || "day";
    const [current, previous] = await Promise.all([
      dashboardRepo.revenueByPeriod(hostId, range.from, range.to, unit),
      dashboardRepo.revenueByPeriod(
        hostId,
        range.previousFrom,
        range.previousTo,
        unit,
      ),
    ]);
    return {
      period: { from: range.from, to: range.to, groupBy: unit },
      grossPaidBookingValueByCurrency: revenueSummary(current),
      trend: current.map((x) => ({
        period: x._id.period,
        currency: x._id.currency,
        grossPaidBookingValue: x.amount,
        paymentCount: x.count,
      })),
      previousGrossPaidBookingValueByCurrency: revenueSummary(previous),
      platformCommission: null,
      hostNetEarnings: null,
      refunds: null,
      payouts: null,
      unsupported:
        "Commission, refund amounts, and payout amounts are not represented in the schema.",
    };
  },
  bookings: async (hostId, query) => {
    const { from, to } = rangeFor(query);
    const [statuses, metrics, recent] = await Promise.all([
      dashboardRepo.bookingStatuses(hostId),
      dashboardRepo.bookingMetrics(hostId, from, to),
      dashboardRepo.recentBookings(
        hostId,
        (query.page - 1) * query.limit,
        query.limit,
      ),
    ]);
    return {
      period: { from, to },
      byStatus: statusMap(statuses),
      bookingCount: metrics.count,
      grossBookingValueByCurrency: metrics.grossBookingValueByCurrency,
      averageBookingValueByCurrency: metrics.averageBookingValueByCurrency,
      cancellationRate: metrics.count
        ? rounded((metrics.cancelled / metrics.count) * 100)
        : 0,
      upcoming: metrics.upcoming,
      completed: metrics.completed,
      recent: { page: query.page, limit: query.limit, items: recent },
    };
  },
  adminUsers: async (query) => {
    const { from, to } = rangeFor(query);
    const [roles, statuses, newUsers, newHosts] = await Promise.all([
      dashboardRepo.userRoles(),
      dashboardRepo.userStatuses(),
      dashboardRepo.countUsers({ createdAt: { $gte: from, $lt: to } }),
      dashboardRepo.countHosts({ createdAt: { $gte: from, $lt: to } }),
    ]);
    return {
      period: { from, to },
      roleDistribution: statusMap(roles),
      accountStatus: {
        active: statuses.find((x) => x._id === true)?.count || 0,
        inactive: statuses.find((x) => x._id === false)?.count || 0,
      },
      newUsers,
      newHosts,
    };
  },
  adminProperties: async () => {
    const [statuses, distribution] = await Promise.all([
      dashboardRepo.propertyStatuses(),
      dashboardRepo.propertyBreakdown(),
    ]);
    return {
      byStatus: statusMap(statuses),
      pendingApprovals: statuses.find((x) => x._id === "pending")?.count || 0,
      published: statuses.find((x) => x._id === "approved")?.count || 0,
      rejected: statuses.find((x) => x._id === "rejected")?.count || 0,
      distribution,
    };
  },
  operations: async (query) => {
    const { from, to } = rangeFor(query);
    return {
      period: { from, to },
      failedPayments: await dashboardRepo.failedPayments(from, to),
      backgroundJobs: null,
      queueHealth: null,
      unresolvedSupportCases: null,
      unsupported: "No job, queue, or support case models are configured.",
    };
  },
  hostOverview: async (hostId, query) => {
    const { from, to } = rangeFor(query);
    const groupBy =
      query.groupBy ||
      (Math.ceil((to - from) / 86400000) > 45 ? "week" : "day");
    const [
      statuses,
      properties,
      statusesBooked,
      allBookingStatuses,
      metrics,
      currentStays,
      occupancy,
      paid,
      trend,
      reviews,
      recent,
      propertyCards,
      profile,
      propertyAverages,
    ] = await Promise.all([
      dashboardRepo.propertyStatuses(hostId),
      dashboardRepo.countProperties({ host: hostId }),
      dashboardRepo.bookingStatuses(hostId, from, to),
      dashboardRepo.bookingStatuses(hostId),
      dashboardRepo.bookingMetrics(hostId, from, to),
      dashboardRepo.currentHostStays(hostId),
      dashboardRepo.hostOccupancy(hostId, from, to),
      dashboardRepo.grossTotals(hostId, from, to),
      dashboardRepo.revenueByPeriod(hostId, from, to, groupBy),
      dashboardRepo.hostReviews(hostId, from, to),
      dashboardRepo.recentBookings(hostId, 0, 6, from, to),
      dashboardRepo.hostPropertyCards(hostId),
      dashboardRepo.hostProfile(hostId),
      dashboardRepo.hostPropertyAverages(hostId),
    ]);
    const byStatus = statusMap(statusesBooked);
    for (const status of [
      "pending",
      "confirmed",
      "completed",
      "cancelled",
      "rejected",
      "expired",
    ])
      byStatus[status] ??= 0;
    const byPropertyStatus = statusMap(statuses);
    for (const status of [
      "approved",
      "pending",
      "rejected",
      "draft",
      "suspended",
      "inactive",
    ])
      byPropertyStatus[status] ??= 0;
    const nextSteps = [];
    if (!profile?.firstName || !profile?.lastName || !profile?.phone)
      nextSteps.push({
        id: "profile",
        title: "Complete your host profile",
        description:
          "Add your contact details so guests and support can reach you.",
        href: "/dashboard/profile",
      });
    if (!properties)
      nextSteps.push({
        id: "first-property",
        title: "Add your first property",
        description: "Create a listing to start welcoming guests.",
        href: "/dashboard/properties/new",
      });
    else if (byPropertyStatus.rejected)
      nextSteps.push({
        id: "rejected-listings",
        title: "Update a rejected listing",
        description: `${byPropertyStatus.rejected} listing${byPropertyStatus.rejected === 1 ? " needs" : "s need"} changes before review.`,
        href: "/dashboard/properties",
      });
    else if (byPropertyStatus.draft)
      nextSteps.push({
        id: "draft-listings",
        title: "Finish a draft listing",
        description: `${byPropertyStatus.draft} listing${byPropertyStatus.draft === 1 ? " is" : "s are"} still unpublished.`,
        href: "/dashboard/properties",
      });
    else if (byPropertyStatus.pending)
      nextSteps.push({
        id: "pending-listings",
        title: "Track listing approval",
        description: `${byPropertyStatus.pending} listing${byPropertyStatus.pending === 1 ? " is" : "s are"} awaiting review.`,
        href: "/dashboard/properties",
      });
    const pendingBookingCount =
      allBookingStatuses.find(({ _id }) => _id === "pending")?.count || 0;
    if (pendingBookingCount)
      nextSteps.push({
        id: "pending-bookings",
        title: "Review booking requests",
        description: `${pendingBookingCount} reservation${pendingBookingCount === 1 ? " needs" : "s need"} your attention.`,
        href: "/dashboard/bookings",
      });
    if (reviews.unanswered)
      nextSteps.push({
        id: "reviews",
        title: "Respond to guest reviews",
        description: `${reviews.unanswered} review${reviews.unanswered === 1 ? " is" : "s are"} waiting for a response.`,
        href: "/dashboard/reviews",
      });
    return {
      period: {
        from,
        to,
        bookingsBy: "createdAt",
        paymentsBy: "paidAt",
        reviewsBy: "createdAt",
        propertyStatusesBy: "current status",
      },
      properties: {
        total: properties,
        byStatus: byPropertyStatus,
        items: propertyCards,
      },
      bookings: {
        total: metrics.count,
        byStatus,
        upcoming: metrics.upcoming,
        activeStays: currentStays,
        completed: byStatus.completed,
        cancelled: byStatus.cancelled,
        expired: byStatus.expired,
        latest: recent,
      },
      finance: {
        grossBookingValueByCurrency: metrics.grossBookingValueByCurrency,
        paidPaymentAmountsByCurrency: revenueSummary(paid),
        hostEarnings: null,
        paidOut: null,
        pendingPayout: null,
      },
      paidTrend: {
        groupBy,
        items: trend.map((x) => ({
          period: x._id.period,
          currency: x._id.currency,
          amount: x.amount,
          paymentCount: x.count,
        })),
      },
      reviews: {
        total: reviews.count,
        averageRating: rounded(reviews.averageRating),
      },
      totalReviews: reviews.count,
      averageGuestRating: rounded(reviews.averageRating),
      averageNightlyRate: propertyAverages.averageNightlyRate,
      occupancy,
      actions: {
        pendingBookings: pendingBookingCount,
        rejectedProperties: byPropertyStatus.rejected,
      },
      nextSteps,
      unsupported:
        "Host net earnings and payout balances are unavailable because commission, deduction, refund accounting, and payout records are not modeled.",
    };
  },
  hostProperties: async (hostId, query) => ({
    page: query.page,
    limit: query.limit,
    items: await dashboardRepo.hostPropertyPerformance(
      hostId,
      (query.page - 1) * query.limit,
      query.limit,
    ),
  }),
};
