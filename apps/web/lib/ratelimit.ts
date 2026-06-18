import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { env } from "./env";

// Return mock limiter if environment variables are missing
const getMockLimiter = () => ({
  limit: async () => {
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") {
       throw new Error("Missing Upstash Redis environment variables in production");
    }
    console.warn("Missing Upstash Redis environment variables. Rate limit bypassed.");
    return { success: true, pending: Promise.resolve(), limit: 100, remaining: 99, reset: Date.now() + 60000 };
  }
});

let redis: Redis | null = null;

if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) {
  redis = new Redis({
    url: env.UPSTASH_REDIS_REST_URL,
    token: env.UPSTASH_REDIS_REST_TOKEN,
  });
} else {
  console.warn("Missing Upstash Redis environment variables. Rate limiting is disabled.");
}

// 10 requests per minute per IP for billing
export const billingRateLimit = redis 
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, "1 m") }) 
  : getMockLimiter();

// 30 requests per minute per Agency for AI
export const aiRateLimit = redis 
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(30, "1 m") }) 
  : getMockLimiter();

// 20 requests per minute per User for uploads
export const uploadsRateLimit = redis 
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(20, "1 m") }) 
  : getMockLimiter();

// 60 requests per minute per User for generic mutations
export const mutationsRateLimit = redis 
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(60, "1 m") }) 
  : getMockLimiter();

// 5 requests per minute per IP for contact forms
export const contactRateLimit = redis 
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, "1 m") }) 
  : getMockLimiter();

// 3 requests per hour per IP for signup
export const signupRateLimit = redis 
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(3, "1 h") }) 
  : getMockLimiter();

// 5 requests per minute per IP for auth (defense in depth)
export const authRateLimit = redis 
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, "1 m") }) 
  : getMockLimiter();
