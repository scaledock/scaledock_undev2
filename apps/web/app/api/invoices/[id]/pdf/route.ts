import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../../../server/db";
import { invoices, agencies } from "../../../../../server/db/schema";
import { eq } from "drizzle-orm";
import { generateGSTInvoicePDF } from "../../../../../lib/pdf";
import { auth } from "@clerk/nextjs/server";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) return new NextResponse("Unauthorized", { status: 401 });

  const [invoice] = await db.select({
    id: invoices.id,
    amount: invoices.amount,
    status: invoices.status,
    created_at: invoices.created_at,
    currency: invoices.currency,
    agency_id: invoices.agency_id
  }).from(invoices).where(eq(invoices.id, params.id));

  if (!invoice) return new NextResponse("Invoice not found", { status: 404 });

  const [agencyData] = await db.select().from(agencies).where(eq(agencies.id, invoice.agency_id));
  
  if (!agencyData) return new NextResponse("Agency not found", { status: 404 });

  // This is a ScaleDock to Agency invoice.
  // Agency is the "client", ScaleDock is the "agency".
  const stream = await generateGSTInvoicePDF({
    ...invoice,
    invoice_number: null,
    client: {
      name: agencyData.name,
      company_name: agencyData.legal_entity || agencyData.name,
      gstin: agencyData.gst_number,
      address: agencyData.address
    }
  }, {
    name: "ScaleDock",
    company_name: "ScaleDock Tech Pvt Ltd",
    gstin: "29AABCU9603R1ZX",
    address: "Bangalore, India"
  });

  return new NextResponse(stream as any, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="invoice-${invoice.id.slice(0, 8)}.pdf"`,
    },
  });
}
