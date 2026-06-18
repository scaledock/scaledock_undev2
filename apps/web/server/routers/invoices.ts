import { router, protectedProcedure } from '../trpc';
import { db } from '../db';
import { invoices, agencies } from '../db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { z } from 'zod';
import { calculateGst, amountToIndianWords, generateInvoiceNumber } from '../../lib/gst';

export const invoicesRouter = router({
  list: protectedProcedure
    .input(z.object({
      status: z.string().optional()
    }).optional())
    .query(async ({ ctx, input }) => {
      return db.query.invoices.findMany({
        where: input?.status 
          ? and(eq(invoices.agency_id, ctx.agencyId), eq(invoices.status, input.status))
          : eq(invoices.agency_id, ctx.agencyId),
        orderBy: [desc(invoices.created_at)],
      });
    }),

  create: protectedProcedure
    .input(z.object({
      clientId: z.string().uuid().nullable(),
      projectId: z.string().uuid().nullable(),
      recipientName: z.string(),
      recipientGstin: z.string().nullable(),
      recipientAddress: z.any().nullable(),
      placeOfSupply: z.string(),
      items: z.array(z.object({
        description: z.string(),
        quantity: z.number(),
        rate: z.number()
      })),
    }))
    .mutation(async ({ ctx, input }) => {
      // Fetch agency details for supplier state code
      const agency = await db.query.agencies.findFirst({
        where: eq(agencies.id, ctx.agencyId)
      });

      if (!agency) {
        throw new Error("Agency not found");
      }

      // Calculate totals
      let subtotal = 0;
      const lineItems = input.items.map(item => {
        const amount = item.quantity * item.rate;
        subtotal += amount;
        return { ...item, amount };
      });

      const supplierState = agency.gst_state_code;
      const recipientState = input.placeOfSupply;
      
      const { igst, cgst, sgst, totalAmount } = calculateGst(subtotal, supplierState, recipientState);
      const amountWords = amountToIndianWords(totalAmount);

      // Generate invoice number race-safely
      const today = new Date();
      const year = today.getFullYear();
      const month = today.getMonth() + 1;
      const fyStart = month >= 4 ? year : year - 1;
      const fyEnd = (fyStart + 1).toString().slice(-2);
      const fy = `${fyStart}-${fyEnd}`; // e.g. "2026-27"

      const [{ next }] = await db.execute(require("drizzle-orm").sql`
        INSERT INTO invoice_sequences (agency_id, financial_year, last_number)
        VALUES (${ctx.agencyId}, ${fy}, 1)
        ON CONFLICT (agency_id, financial_year)
        DO UPDATE SET last_number = invoice_sequences.last_number + 1
        RETURNING last_number AS next
      `);

      const sequence = Number(next);
      const invoiceNumber = generateInvoiceNumber("INV", sequence);

      const [newInvoice] = await db.insert(invoices).values({
        agency_id: ctx.agencyId,
        invoice_number: invoiceNumber,
        status: "pending",
        amount: Math.round(totalAmount * 100), // paise
        currency: "INR",
        subtotal_amount: subtotal.toString(),
        igst_amount: igst.toString(),
        cgst_amount: cgst.toString(),
        sgst_amount: sgst.toString(),
        amount_in_words: amountWords,
        place_of_supply: input.placeOfSupply,
        recipient_name: input.recipientName,
        recipient_gstin: input.recipientGstin,
        recipient_address: input.recipientAddress,
        line_items: lineItems,
      }).returning();

      return newInvoice;
    }),
    
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await db.delete(invoices).where(
        and(eq(invoices.id, input.id), eq(invoices.agency_id, ctx.agencyId))
      );
      return { success: true };
    }),
});
