import { z } from 'zod';
import { protectedProcedure, router } from '../trpc';
import { db } from '../db';
import { ai_provider_config } from '../db/schema';
import { eq } from 'drizzle-orm';
import { encrypt, decrypt } from '../../lib/encryption';
import { TRPCError } from '@trpc/server';
import { logAudit } from '../../lib/audit';

export const aiProviderRouter = router({
  getAIProviderConfig: protectedProcedure.query(async ({ ctx }) => {
    const [config] = await db.select().from(ai_provider_config).where(eq(ai_provider_config.agency_id, ctx.agencyId));
    if (!config) return null;
    
    let maskedApiKey = '';
    try {
      const decrypted = decrypt(config.encrypted_api_key);
      if (decrypted.length > 4) {
        maskedApiKey = `****${decrypted.slice(-4)}`;
      } else {
        maskedApiKey = '****';
      }
    } catch (e) {
      // Invalid encryption
      maskedApiKey = '****';
    }

    return {
      provider: config.provider,
      maskedApiKey,
      isActive: config.is_active,
      testedAt: config.tested_at,
    };
  }),

  saveAIProviderConfig: protectedProcedure
    .input(z.object({ provider: z.enum(['groq', 'openai', 'gemini']), apiKey: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      // Format validation
      let valid = false;
      if (input.provider === 'groq' && input.apiKey.startsWith('gsk_')) valid = true;
      if (input.provider === 'openai' && input.apiKey.startsWith('sk-')) valid = true;
      if (input.provider === 'gemini' && input.apiKey.startsWith('AIza')) valid = true;

      if (!valid) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Invalid API key format for selected provider' });
      }

      const encrypted = encrypt(input.apiKey);

      const existing = await db.select().from(ai_provider_config).where(eq(ai_provider_config.agency_id, ctx.agencyId));
      if (existing.length > 0) {
        await db.update(ai_provider_config).set({
          provider: input.provider,
          encrypted_api_key: encrypted,
          is_active: false,
          updated_at: new Date()
        }).where(eq(ai_provider_config.agency_id, ctx.agencyId));
      } else {
        await db.insert(ai_provider_config).values({
          agency_id: ctx.agencyId,
          provider: input.provider,
          encrypted_api_key: encrypted,
          is_active: false,
        });
      }

      await logAudit({
        agencyId: ctx.agencyId,
        userId: ctx.user!.id,
        action: 'ai.key_updated',
        targetId: input.provider,
      });

      return { success: true };
    }),

  testAIProviderConnection: protectedProcedure.mutation(async ({ ctx }) => {
    const [config] = await db.select().from(ai_provider_config).where(eq(ai_provider_config.agency_id, ctx.agencyId));
    if (!config) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'No AI Provider config found' });
    }

    let apiKey = '';
    try {
      apiKey = decrypt(config.encrypted_api_key);
    } catch {
      throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to decrypt API key' });
    }

    try {
      if (config.provider === 'groq') {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'llama-3.1-8b-instant', max_tokens: 5, messages: [{ role: 'user', content: 'Say hi' }] })
        });
        if (!res.ok) throw new Error('Groq API error');
      } else if (config.provider === 'openai') {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'gpt-3.5-turbo', max_tokens: 5, messages: [{ role: 'user', content: 'Say hi' }] })
        });
        if (!res.ok) throw new Error('OpenAI API error');
      } else if (config.provider === 'gemini') {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`);
        if (!res.ok) throw new Error('Gemini API error');
      }

      await db.update(ai_provider_config)
        .set({ is_active: true, tested_at: new Date() })
        .where(eq(ai_provider_config.agency_id, ctx.agencyId));
      
      return { success: true };
    } catch (e: any) {
      console.error('AI Connection Test Error:', e);
      if (e.message !== 'Groq API error' && e.message !== 'OpenAI API error' && e.message !== 'Gemini API error') {
        console.error('Inner fetch error:', e.cause);
      }
      await db.update(ai_provider_config)
        .set({ is_active: false })
        .where(eq(ai_provider_config.agency_id, ctx.agencyId));
      return { success: false, error: 'Invalid API key or connection failed' };
    }
  }),

  removeAIProviderConfig: protectedProcedure.mutation(async ({ ctx }) => {
    const config = await db.select().from(ai_provider_config).where(eq(ai_provider_config.agency_id, ctx.agencyId));
    if (config.length > 0) {
      await db.delete(ai_provider_config).where(eq(ai_provider_config.agency_id, ctx.agencyId));
      await logAudit({
        agencyId: ctx.agencyId,
        userId: ctx.user!.id,
        action: 'ai.key_deleted',
        targetId: config[0].provider,
      });
    }
    return { success: true };
  })
});
