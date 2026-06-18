import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().min(1, "NEXT_PUBLIC_SUPABASE_URL is required"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, "NEXT_PUBLIC_SUPABASE_ANON_KEY is required"),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, "SUPABASE_SERVICE_ROLE_KEY is required"),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1, "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is required"),
  CLERK_SECRET_KEY: z.string().min(1, "CLERK_SECRET_KEY is required"),
  NEXT_PUBLIC_APP_URL: z.string().min(1, "NEXT_PUBLIC_APP_URL is required"),
  BILLING_ENABLED: z.string().default('false'),
  RAZORPAY_MODE: z.enum(['test', 'live']).default('test'),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_TEST_KEY_ID: z.string().optional(),
  RAZORPAY_TEST_KEY_SECRET: z.string().optional(),
  RAZORPAY_LIVE_KEY_ID: z.string().optional(),
  RAZORPAY_LIVE_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  AI_ENABLED: z.string().default('false'),
  GROQ_API_KEY: z.string().optional(),
  NEXT_PUBLIC_SENTRY_DSN_CLIENT: z.string().url().optional(),
  SENTRY_DSN_SERVER: z.string().url().optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  QSTASH_CURRENT_SIGNING_KEY: z.string().optional(),
  QSTASH_NEXT_SIGNING_KEY: z.string().optional(),
  QSTASH_URL: z.string().url().optional(),
  QSTASH_TOKEN: z.string().optional(),
  ENCRYPTION_KEY: z.string().optional(),
});

let parsedEnvData: any = {};

if (!!process.env.SKIP_ENV_VALIDATION) {
  console.warn("Skipping environment variable validation due to SKIP_ENV_VALIDATION flag.");
  parsedEnvData = process.env;
} else {
  const parsedEnv = envSchema.safeParse(process.env);
  if (!parsedEnv.success) {
    console.error("❌ Invalid environment variables:", parsedEnv.error.flatten().fieldErrors);
    throw new Error("Invalid environment variables");
  }
  parsedEnvData = parsedEnv.data;
}

export const env = parsedEnvData as z.infer<typeof envSchema>;
