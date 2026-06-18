import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Create styles
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: '#333',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
    borderBottom: '1px solid #eee',
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  companyInfo: {
    marginTop: 10,
    lineHeight: 1.5,
  },
  invoiceDetails: {
    textAlign: 'right',
    lineHeight: 1.5,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 5,
    backgroundColor: '#f8fafc',
    padding: 5,
  },
  table: {
    width: '100%',
    marginTop: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottom: '1px solid #000',
    paddingBottom: 5,
    fontWeight: 'bold',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '1px solid #eee',
    paddingVertical: 8,
  },
  col1: { width: '5%' },
  col2: { width: '40%' },
  col3: { width: '15%', textAlign: 'right' },
  col4: { width: '20%', textAlign: 'right' },
  col5: { width: '20%', textAlign: 'right' },
  totalsContainer: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  totalsTable: {
    width: '50%',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottom: '1px solid #eee',
  },
  finalTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    fontWeight: 'bold',
    borderBottom: '2px solid #000',
    borderTop: '2px solid #000',
    marginTop: 5,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    fontSize: 8,
    textAlign: 'center',
    color: '#666',
    borderTop: '1px solid #eee',
    paddingTop: 10,
  }
});

interface InvoicePDFProps {
  invoiceData: any;
  agencyData: any;
}

export const InvoicePDF = ({ invoiceData, agencyData }: InvoicePDFProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{agencyData.name}</Text>
          <View style={styles.companyInfo}>
            <Text>GSTIN: {agencyData.gstin || 'N/A'}</Text>
            <Text>PAN: {agencyData.pan || 'N/A'}</Text>
            <Text>{agencyData.billing_address?.street || ''}</Text>
            <Text>{agencyData.billing_address?.city || ''}, {agencyData.billing_address?.state || ''} {agencyData.billing_address?.zip || ''}</Text>
          </View>
        </View>
        <View style={styles.invoiceDetails}>
          <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 10 }}>TAX INVOICE</Text>
          <Text>Invoice #: {invoiceData.invoice_number}</Text>
          <Text>Date: {new Date(invoiceData.created_at).toLocaleDateString()}</Text>
          <Text>Place of Supply: {invoiceData.place_of_supply}</Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 }}>
        <View style={{ width: '45%' }}>
          <Text style={styles.sectionTitle}>Billed To</Text>
          <Text style={{ fontWeight: 'bold' }}>{invoiceData.recipient_name}</Text>
          <Text>GSTIN: {invoiceData.recipient_gstin || 'Unregistered'}</Text>
          {invoiceData.recipient_address && (
            <>
              <Text>{invoiceData.recipient_address.street}</Text>
              <Text>{invoiceData.recipient_address.city}, {invoiceData.recipient_address.state} {invoiceData.recipient_address.zip}</Text>
            </>
          )}
        </View>
      </View>

      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <Text style={styles.col1}>#</Text>
          <Text style={styles.col2}>Description</Text>
          <Text style={styles.col3}>Qty</Text>
          <Text style={styles.col4}>Rate</Text>
          <Text style={styles.col5}>Amount</Text>
        </View>
        
        {invoiceData.line_items?.map((item: any, i: number) => (
          <View style={styles.tableRow} key={i}>
            <Text style={styles.col1}>{i + 1}</Text>
            <Text style={styles.col2}>{item.description}</Text>
            <Text style={styles.col3}>{item.quantity}</Text>
            <Text style={styles.col4}>₹{item.rate}</Text>
            <Text style={styles.col5}>₹{item.amount}</Text>
          </View>
        ))}
      </View>

      <View style={styles.totalsContainer}>
        <View style={styles.totalsTable}>
          <View style={styles.totalRow}>
            <Text>Subtotal</Text>
            <Text>₹{invoiceData.subtotal_amount}</Text>
          </View>
          {Number(invoiceData.igst_amount) > 0 ? (
            <View style={styles.totalRow}>
              <Text>IGST (18%)</Text>
              <Text>₹{invoiceData.igst_amount}</Text>
            </View>
          ) : (
            <>
              <View style={styles.totalRow}>
                <Text>CGST (9%)</Text>
                <Text>₹{invoiceData.cgst_amount}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text>SGST (9%)</Text>
                <Text>₹{invoiceData.sgst_amount}</Text>
              </View>
            </>
          )}
          <View style={styles.finalTotal}>
            <Text>Total</Text>
            <Text>₹{invoiceData.total_amount}</Text>
          </View>
        </View>
      </View>

      <View style={{ marginTop: 30 }}>
        <Text style={{ fontWeight: 'bold' }}>Amount in Words:</Text>
        <Text style={{ marginTop: 5 }}>{invoiceData.amount_in_words}</Text>
      </View>

      <View style={styles.footer}>
        <Text>This is a computer generated invoice and does not require a signature.</Text>
      </View>
    </Page>
  </Document>
);
