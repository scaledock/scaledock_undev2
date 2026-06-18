import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/server/db";
import { invoices, agencies, users } from "@/server/db/schema";
import { eq, and } from "drizzle-orm";
import { renderToStream } from "@react-pdf/renderer";
import { InvoicePDF } from "@/components/pdf/InvoicePDF";
import React from "react";

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const invoiceId = searchParams.get("id");

    if (!invoiceId) {
      return new NextResponse("Invoice ID required", { status: 400 });
    }

    const userRecord = await db.query.users.findFirst({
      where: eq(users.clerk_id, userId)
    });

    if (!userRecord || !userRecord.agency_id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const invoice = await db.query.invoices.findFirst({
      where: and(
        eq(invoices.id, invoiceId),
        eq(invoices.agency_id, userRecord.agency_id)
      )
    });

    if (!invoice) {
      return new NextResponse("Invoice not found", { status: 404 });
    }

    const agency = await db.query.agencies.findFirst({
      where: eq(agencies.id, userRecord.agency_id)
    });

    if (!agency) {
      return new NextResponse("Agency not found", { status: 404 });
    }

    // @ts-expect-error React 18 compatibility with react-pdf
    const stream = await renderToStream(React.createElement(InvoicePDF, { invoiceData: invoice, agencyData: agency }));

    return new NextResponse(stream as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="invoice-${invoice.invoice_number}.pdf"`,
      },
    });
  } catch (error) {
    console.error("[Invoice Generate Error]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
