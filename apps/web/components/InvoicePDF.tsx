import React from 'react';
import { Page, Text, View, Document, StyleSheet, Image, Font } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Helvetica',
    fontSize: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  logo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  section: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  label: {
    width: 100,
    fontWeight: 'bold',
    color: '#64748b',
  },
  value: {
    flex: 1,
    color: '#0f172a',
  },
  table: {
    marginTop: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#cbd5e1',
    paddingBottom: 5,
    marginBottom: 10,
    fontWeight: 'bold',
    color: '#475569',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingVertical: 8,
    color: '#0f172a',
  },
  colDescription: { flex: 2 },
  colQty: { flex: 1, textAlign: 'center' },
  colPrice: { flex: 1, textAlign: 'right' },
  colTotal: { flex: 1, textAlign: 'right' },
  totals: {
    marginTop: 20,
    alignItems: 'flex-end',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 5,
    width: 200,
  },
  totalLabel: {
    flex: 1,
    textAlign: 'right',
    paddingRight: 10,
    color: '#64748b',
  },
  totalValue: {
    width: 80,
    textAlign: 'right',
    color: '#0f172a',
  },
  grandTotalLabel: {
    flex: 1,
    textAlign: 'right',
    paddingRight: 10,
    fontWeight: 'bold',
    fontSize: 12,
  },
  grandTotalValue: {
    width: 80,
    textAlign: 'right',
    fontWeight: 'bold',
    fontSize: 12,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 10,
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 8,
  },
});

interface InvoicePDFProps {
  invoiceNumber: string;
  date: string;
  agencyName: string;
  agencyGst?: string;
  agencyAddress?: string;
  planName: string;
  amount: number;
}

export const InvoicePDF: React.FC<InvoicePDFProps> = ({
  invoiceNumber,
  date,
  agencyName,
  agencyGst,
  agencyAddress,
  planName,
  amount, // Amount in paise
}) => {
  const baseAmount = (amount / 100) / 1.18; // Reverse calculate base price assuming 18% GST inclusive
  const gstAmount = (amount / 100) - baseAmount;
  const totalAmount = amount / 100;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>ScaleDock</Text>
            <Text style={{ marginTop: 5, color: '#64748b' }}>SaaS Agency Operating System</Text>
            <Text style={{ color: '#64748b' }}>GSTIN: 27AABCU9603R1ZX</Text>
          </View>
          <View>
            <Text style={styles.title}>TAX INVOICE</Text>
            <Text style={{ marginTop: 5, color: '#64748b', textAlign: 'right' }}>#{invoiceNumber}</Text>
            <Text style={{ color: '#64748b', textAlign: 'right' }}>Date: {date}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={{ fontWeight: 'bold', marginBottom: 5, fontSize: 12 }}>Billed To:</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Agency Name:</Text>
            <Text style={styles.value}>{agencyName}</Text>
          </View>
          {agencyGst && (
            <View style={styles.row}>
              <Text style={styles.label}>GSTIN:</Text>
              <Text style={styles.value}>{agencyGst}</Text>
            </View>
          )}
          {agencyAddress && (
            <View style={styles.row}>
              <Text style={styles.label}>Address:</Text>
              <Text style={styles.value}>{agencyAddress}</Text>
            </View>
          )}
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.colDescription}>Description</Text>
            <Text style={styles.colQty}>Qty</Text>
            <Text style={styles.colPrice}>Unit Price</Text>
            <Text style={styles.colTotal}>Total</Text>
          </View>
          
          <View style={styles.tableRow}>
            <Text style={styles.colDescription}>ScaleDock {planName} Plan (1 Month)</Text>
            <Text style={styles.colQty}>1</Text>
            <Text style={styles.colPrice}>₹{baseAmount.toFixed(2)}</Text>
            <Text style={styles.colTotal}>₹{baseAmount.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal:</Text>
            <Text style={styles.totalValue}>₹{baseAmount.toFixed(2)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>IGST (18%):</Text>
            <Text style={styles.totalValue}>₹{gstAmount.toFixed(2)}</Text>
          </View>
          <View style={[styles.totalRow, { marginTop: 10 }]}>
            <Text style={styles.grandTotalLabel}>Total Amount:</Text>
            <Text style={styles.grandTotalValue}>₹{totalAmount.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>This is a computer-generated invoice and does not require a signature.</Text>
          <Text>Thank you for choosing ScaleDock!</Text>
        </View>
      </Page>
    </Document>
  );
};
