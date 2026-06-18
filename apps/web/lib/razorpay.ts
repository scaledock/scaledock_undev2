import Razorpay from 'razorpay';
import { env } from './env';

const mode = env.RAZORPAY_MODE || 'test';

// Use specific keys based on mode, fallback to legacy RAZORPAY_KEY_ID if not provided
const key_id = mode === 'live' 
  ? (env.RAZORPAY_LIVE_KEY_ID || env.RAZORPAY_KEY_ID)
  : (env.RAZORPAY_TEST_KEY_ID || env.RAZORPAY_KEY_ID);

const key_secret = mode === 'live'
  ? (env.RAZORPAY_LIVE_KEY_SECRET || env.RAZORPAY_KEY_SECRET)
  : (env.RAZORPAY_TEST_KEY_SECRET || env.RAZORPAY_KEY_SECRET);

export const razorpayKeyId = key_id;

if (!key_id || !key_secret) {
  console.warn(`Razorpay keys missing for mode: ${mode}`);
}

export const razorpay = new Razorpay({
  key_id: key_id || 'dummy_key',
  key_secret: key_secret || 'dummy_secret',
});
