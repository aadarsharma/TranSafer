// A public demo with play money: visitors approve their own deposits. Never enable this with real funds.
export const demoMode = () => process.env.DEMO_MODE === "true";

// Lets you play the bank. In production builds it is only available in demo mode.
export const simulatorEnabled = () =>
    demoMode() || (process.env.NODE_ENV !== "production" && process.env.ENABLE_BANK_SIMULATOR === "true");
