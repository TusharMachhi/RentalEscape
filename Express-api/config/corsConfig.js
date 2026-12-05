import cors from "cors";

export const configureCors = () => {
  const configuredOrigins = process.env.ORIGINS
    ? process.env.ORIGINS.split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    : [];
  const localOrigins =
    process.env.NODE_ENV === "development"
      ? [
          "http://localhost:3000",
          "http://localhost:5173",
          "http://localhost:5174",
          "http://localhost:4173",
        ]
      : [];
  const allowOrigins = new Set([...configuredOrigins, ...localOrigins]);

  return cors({
    origin: (origin, callback) => {
      if (!origin || allowOrigins.has(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error("not allow by cors"));
      }
    },
    credentials: true,
    methods: ["POST", "PATCH", "GET", "PUT", "DELETE"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-CSRF-Token",
      "X-Client-App",
      "Accept-Version",
    ],
    exposedHeaders: [],

    optionsSuccessStatus: 204,
    maxAge: 600,
  });
};
