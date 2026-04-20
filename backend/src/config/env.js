import dotenv from "dotenv";

dotenv.config();

function readEnv(name, { required = false, defaultValue = "" } = {}) {
  const v = (process.env[name] ?? defaultValue).trim();
  if (required && !v) {
    throw new Error(`${name} is required`);
  }
  return v;
}

export const env = {
  PORT: Number(process.env.PORT || 4000),
  ANTHROPIC_API_KEY: readEnv("ANTHROPIC_API_KEY", { required: true }),
  ANTHROPIC_MODEL: readEnv("ANTHROPIC_MODEL", {
    defaultValue: "claude-sonnet-4-6",
  }),
};

