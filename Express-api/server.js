import "dotenv-flow/config";
import { app } from "./app.js";
import { connectDB } from "./database/db.js";
import { validateMailConfiguration } from "./config/mail.config.js";
import { bookingRepo } from "./repositories/booking.repo.js";

const PORT = process.env.PORT;
console.log("node env", process.env.NODE_ENV);
const startServer = async () => {
  validateMailConfiguration();
  await connectDB();

  // Expire abandoned holds on the backend so dates are released even if the
  // guest closes their browser. The database filter is idempotent.
  const expirationTimer = setInterval(() => {
    bookingRepo.expirePending().catch((error) => console.error("Booking expiration sweep failed", error.message));
  }, 60_000);
  expirationTimer.unref();

  app.listen(PORT, () => {
    console.log(`SERVER CONNECTED ON ${PORT}`);
  });
};
startServer();
