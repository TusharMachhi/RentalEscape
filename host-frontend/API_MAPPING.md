# Host frontend API mapping

All responses are read from the existing Express API's `ResponseApi.data` envelope. Browser requests use `NEXT_PUBLIC_API_URL`, `withCredentials: true`, and the backend's HttpOnly cookies. Query functions pass AbortSignal from TanStack Query.

For the overview, booking counts and latest bookings use booking `createdAt`; payment totals and chart buckets use verified `paidAt`; review totals and average rating use visible review `createdAt`. Property status totals and the recent property list are a current snapshot and do not change with the date filter. The date range is inclusive in UTC calendar days.

Run locally with `npm install && npm run dev` in this folder. Use `npm test`, `npm run lint`, and `npm run build` for verification. The root `compose.yml` includes this app; its development URL is `http://localhost:5173`. Set `NEXT_PUBLIC_API_URL` to the browser-reachable API URL when building a production image because Next embeds this public value in the client bundle.

| Feature | Method and actual route | Request | Response data | Role | Cache action |
|---|---|---|---|---|---|
| Session | GET `/users/me` | none | User document; must have `role: host` | authenticated | `auth/me` |
| Login | POST `/users/login-user` | `{ email, password }`; server sets access/refresh cookies | User document | public; host role checked by UI | set `auth/me`; non-host is logged out |
| Refresh/logout | POST `/users/refresh-accesstoken`, `/users/logout-user` | cookies | refresh returns message; logout clears cookies | cookie session | remove `auth/me` |
| Categories | GET `/category/getall-catergories` | none | category array | public | 10 minute stale |
| Host properties | GET `/property/host/mine` | `page`, `limit` | `{ properties, pagination }` | host; scope derived from JWT | `host-properties` |
| Create property | POST `/property/create-property` | multipart: thumbnail, images, JSON body fields | success message; no property document | host | invalidate properties and host dashboard |
| Host bookings | GET `/bookings/host` | `page`, `limit` | `{ bookings, pagination }` | host; host ID from JWT | `host-bookings` |
| Booking detail | GET `/bookings/:id` | booking ID | booking document; server checks owner | authenticated owner/admin | `host-bookings/detail/:id` |
| Booking status | PATCH `/bookings/:id/host-status` | `{ status: rejected|completed }` | booking document | host; server validates owner and transition | invalidate bookings and dashboard |
| Dashboard overview | GET `/host/dashboard/overview` | date range (`from`, `to`), optional `groupBy` | date-filtered booking/review/payment metrics, paid trend, latest bookings, current listing distribution/cards, dynamic next steps | host; server scopes every query to JWT host ID | `host-dashboard/overview` |
| Dashboard analytics | GET `/host/dashboard/revenue`, `/bookings`, `/properties` | date range, grouping, pagination | detailed host aggregates | host; server scopes every query to JWT host ID | `host-dashboard/*` |
| Reviews | GET `/reviews/host` | `page`, `limit` | `{ reviews, pagination }` | host; properties resolved from JWT host | `host-reviews` |
| Review response | PATCH `/reviews/:id/response` | `{ message }` | updated review | host; server verifies property ownership | optimistic response, rollback, invalidate reviews |
| Profile photo | PATCH `/users/upload-profile` | multipart `profile` | success message; refetch `/users/me` | authenticated | invalidate `auth/me` |

## Known API gaps

- Host application is handled by the existing user-facing host application flow; host console access requires an approved host role. The host console does not include separate self-registration.
- Booking confirmation/accept transitions; host status API currently permits reject of pending and complete of an ended confirmed booking only.
- Payout history/actions, host earnings/net revenue, refund amounts, and payment settlement accounting.
- Host net earnings and payout balances are unavailable because commission, deduction, refund accounting, and payout records/provider workflow are not modeled.
- Notification preferences/feed and support cases have no backend models or routes. Password recovery and change use the existing auth routes rather than host-specific endpoints.

The frontend intentionally does not call the unauthenticated generic `/users/getall-users` or public property-detail endpoints to perform private host management.
