// Lets you play the bank during local development. Never available in production builds.
export const simulatorEnabled = () =>
    process.env.NODE_ENV !== "production" && process.env.ENABLE_BANK_SIMULATOR === "true";
