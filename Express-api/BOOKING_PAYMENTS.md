# Booking and Razorpay setup

Booking dates and prices are validated by the API. A booking starts as `pending` with a 15 minute hold, becomes `confirmed` only after the backend verifies a captured Razorpay payment, and can become `cancelled` or `expired`. Failed payment attempts leave the hold available for another attempt until it expires. An expiration sweep runs in the API process every minute.

## Environment

Set these only in the Express API environment:

```dotenv
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...
RAZORPAY_MODE=test
```

Never add the secret or webhook secret to a `NEXT_PUBLIC_` variable. The API returns the public Key ID to the authenticated checkout page. `RAZORPAY_MODE` documents which key set is configured; Razorpay selects test or live mode from the credentials.

## Test credentials and webhook

In the Razorpay Dashboard, switch to **Test Mode**, open **Account & Settings → API Keys**, and generate a test key pair. Put the Key ID and Key Secret in the Express API environment and restart it. Configure a webhook pointing to `https://<your-api-host>/api/v1/payments/webhook`, select `payment.captured` and `payment.failed`, and copy the generated webhook secret to `RAZORPAY_WEBHOOK_SECRET`. For local testing, expose the API through a secure tunnel and use that URL as the webhook endpoint.

Use Razorpay's test checkout details from its Test Mode documentation to exercise success and failure cases. A checkout success callback alone never confirms a booking: the API validates its signature and fetches the payment from Razorpay to check order, amount, currency, and captured status. Webhook events are signature checked against the raw request body and deduplicated using the Razorpay event ID. Late captures after a booking hold ends are refunded by the API.

The Razorpay dashboard, API key pair, webhook configuration, and an externally reachable API URL are required for an end-to-end payment. This repository does not include credentials.

## User flow

On a property page, choose dates and guests. The API rechecks availability and creates the server-priced hold. The review page requests a Razorpay order and opens Checkout. After backend verification, the confirmation route displays success only when the booking API returns `confirmed`. Guests can review and cancel bookings under `/bookings`; cancellation does not promise a refund. Razorpay currently supports bookings priced in INR.
