const parseCsvEnv = (env: string | undefined): string[] =>
  env?.split(",").map((str) => str.toLowerCase()) ?? [];

export const isDevelopment = process.env.NODE_ENV === "development";
export const timezone = process.env.REACT_APP_TIMEZONE || "UTC";

export const testChannelNames = parseCsvEnv(
  process.env.REACT_APP_TEST_CHANNEL_NAMES,
);
export const defaultChannelNames = parseCsvEnv(
  process.env.REACT_APP_DEFAULT_CHANNEL_NAMES,
);
export const extraChannelNames = parseCsvEnv(
  process.env.REACT_APP_EXTRA_CHANNEL_NAMES,
);
export const privilegedUsers = parseCsvEnv(
  process.env.REACT_APP_CHAT_COMMANDS_PRIVILEGED_USERS,
);

export const getApiBaseUrl = () => {
  const apiBaseUrl = process.env.REACT_APP_API_BASE_URL?.replace(/\/+$/, "");
  if (!apiBaseUrl)
    throw new Error("REACT_APP_API_BASE_URL environment variable is not set");

  return apiBaseUrl;
};
