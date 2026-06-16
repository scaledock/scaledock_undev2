import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { db } from '@/server/db';
import { users, agencies, roles } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { Client } from '@upstash/qstash';

// The clerk webhook secret will be in the environment variables
const webhookSecret = process.env.CLERK_WEBHOOK_SECRET || '';

const qstash = process.env.QSTASH_TOKEN ? new Client({ token: process.env.QSTASH_TOKEN }) : null;

export async function POST(req: Request) {
  // Get the headers
  const headerPayload = headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error occured -- no svix headers', {
      status: 400
    });
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your secret.
  const wh = new Webhook(webhookSecret);

  let evt: WebhookEvent;

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new Response('Error occured', {
      status: 400
    });
  }

  const eventType = evt.type;

  if (eventType === 'user.created') {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data;
    const email = email_addresses?.[0]?.email_address;
    
    // Note: We cannot insert into `users` yet because `agency_id` is NOT NULL. 
    // They will be inserted at the end of the onboarding flow.

    if (email) {
      // Send welcome email immediately via QStash instead of local React Email directly to avoid blocking
      if (qstash && process.env.NEXT_PUBLIC_APP_URL) {
        try {
          const appUrl = process.env.NEXT_PUBLIC_APP_URL;
          
          await qstash.publishJSON({
            url: `${appUrl}/api/jobs/send-email`,
            body: { type: 'welcome', userId: id, email, firstName: first_name || '' },
          });

          // Day 3
          await qstash.publishJSON({
            url: `${appUrl}/api/jobs/send-email`,
            body: { type: 'day-3-tips', userId: id, email },
            delay: 259200, // 3 days
          });

          // Day 7
          await qstash.publishJSON({
            url: `${appUrl}/api/jobs/send-email`,
            body: { type: 'day-7-feature', userId: id, email },
            delay: 604800, // 7 days
          });

          // Day 13
          await qstash.publishJSON({
            url: `${appUrl}/api/jobs/send-email`,
            body: { type: 'trial-ending', userId: id, email },
            delay: 1123200, // 13 days
          });

          // Day 14
          await qstash.publishJSON({
            url: `${appUrl}/api/jobs/send-email`,
            body: { type: 'trial-ended', userId: id, email },
            delay: 1209600, // 14 days
          });
        } catch (e) {
          console.error('Failed to schedule emails:', e);
        }
      }
    }
  }

  if (eventType === 'user.deleted') {
    const { id } = evt.data;
    if (id) {
      await db.delete(users).where(eq(users.clerk_id, id));
    }
  }

  if (eventType === 'organization.created') {
    const { id, name, created_by } = evt.data;
    
    // We already create agencies in onboarding, so if this fires from Clerk B2B we could sync it,
    // but typically we let onboarding handle it.
  }

  if (eventType === 'organizationMembership.created') {
    const { organization, public_user_data, role } = evt.data;
    const orgId = organization.id;
    const userId = public_user_data.user_id;

    if (userId && orgId) {
      // We no longer sync roles from Clerk Organizations
    }
  }

  if (eventType === 'organizationMembership.deleted') {
    const { public_user_data } = evt.data;
    const userId = public_user_data.user_id;
    
    if (userId) {
      // We no longer sync roles from Clerk Organizations
    }
  }

  return new Response('', { status: 200 });
}
