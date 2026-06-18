import React from 'react';
import { Page, Text, View, Document, StyleSheet, renderToStream, Font } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 12,
    fontFamily: 'Helvetica',
    color: '#333',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    borderBottom: '1 solid #EEE',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  section: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  table: {
    width: '100%',
    marginTop: 20,
    borderTop: '1 solid #000',
    borderBottom: '1 solid #000',
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottom: '1 solid #000',
    backgroundColor: '#F5F5F5',
    padding: 5,
    fontWeight: 'bold',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '1 solid #EEE',
    padding: 5,
  },
  colDescription: { width: '40%' },
  colQty: { width: '15%', textAlign: 'right' },
  colPrice: { width: '20%', textAlign: 'right' },
  colAmount: { width: '25%', textAlign: 'right' },
  totals: {
    marginTop: 20,
    alignItems: 'flex-end',
  },
  totalRow: {
    flexDirection: 'row',
    width: '40%',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  totalRowBold: {
    flexDirection: 'row',
    width: '40%',
    justifyContent: 'space-between',
    marginTop: 5,
    paddingTop: 5,
    borderTop: '1 solid #000',
    fontWeight: 'bold',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    textAlign: 'center',
    color: '#888',
    fontSize: 10,
    borderTop: '1 solid #EEE',
    paddingTop: 10,
  }
});

interface InvoiceData {
  id: string;
  invoice_number: string | null;
  amount: number;
  currency: string;
  status: string;
  created_at: Date;
  client?: {
    name: string;
    company_name: string | null;
    gstin?: string | null;
    address?: string | null;
  } | null;
}

interface AgencyData {
  name: string;
  company_name: string | null;
  gstin?: string | null;
  address?: string | null;
}

const InvoiceDocument = ({ invoice, agency }: { invoice: InvoiceData, agency: AgencyData }) => {
  const isInterState = false; // Simplified logic, in real world compare agency state code vs client state code
  const cgst = invoice.amount * 0.09;
  const sgst = invoice.amount * 0.09;
  const igst = invoice.amount * 0.18;
  const totalWithTax = invoice.amount * 1.18;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>TAX INVOICE</Text>
            <Text>Invoice #: {invoice.invoice_number || invoice.id.slice(0, 8)}</Text>
            <Text>Date: {new Date(invoice.created_at).toLocaleDateString()}</Text>
          </View>
          <View style={{ textAlign: 'right' }}>
            <Text style={{ fontWeight: 'bold' }}>{agency.company_name || agency.name}</Text>
            {agency.address && <Text>{agency.address}</Text>}
            {agency.gstin && <Text>GSTIN: {agency.gstin}</Text>}
          </View>
        </View>

        <View style={styles.row}>
          <View style={{ width: '50%' }}>
            <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Bill To:</Text>
            <Text>{invoice.client?.company_name || invoice.client?.name || 'Unknown Client'}</Text>
            {invoice.client?.address && <Text>{invoice.client.address}</Text>}
            {invoice.client?.gstin && <Text>GSTIN: {invoice.client.gstin}</Text>}
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.colDescription}>Description</Text>
            <Text style={styles.colQty}>Qty</Text>
            <Text style={styles.colPrice}>Price</Text>
            <Text style={styles.colAmount}>Amount</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.colDescription}>Services Rendered</Text>
            <Text style={styles.colQty}>1</Text>
            <Text style={styles.colPrice}>{invoice.amount.toFixed(2)}</Text>
            <Text style={styles.colAmount}>{invoice.amount.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text>Subtotal</Text>
            <Text>{invoice.currency} {invoice.amount.toFixed(2)}</Text>
          </View>
          
          {isInterState ? (
            <View style={styles.totalRow}>
              <Text>IGST (18%)</Text>
              <Text>{invoice.currency} {igst.toFixed(2)}</Text>
            </View>
          ) : (
            <>
              <View style={styles.totalRow}>
                <Text>CGST (9%)</Text>
                <Text>{invoice.currency} {cgst.toFixed(2)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text>SGST (9%)</Text>
                <Text>{invoice.currency} {sgst.toFixed(2)}</Text>
              </View>
            </>
          )}

          <View style={styles.totalRowBold}>
            <Text>Total</Text>
            <Text>{invoice.currency} {totalWithTax.toFixed(2)}</Text>
          </View>
        </View>

        <View style={{ marginTop: 40, alignItems: 'flex-end' }}>
          <Text>For {agency.company_name || agency.name}</Text>
          <View style={{ height: 40 }} />
          <Text>Authorized Signatory</Text>
        </View>

        <View style={styles.footer}>
          <Text>This is a computer generated invoice and does not require a physical signature.</Text>
        </View>
      </Page>
    </Document>
  );
};

export async function generateGSTInvoicePDF(invoice: any, agency: any) {
  return await renderToStream(<InvoiceDocument invoice={invoice} agency={agency} />);
}
