import React from 'react';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 30,
    fontFamily: 'Helvetica'
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 5,
  },
  kpiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  kpiBox: {
    width: '23%',
    padding: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  kpiLabel: {
    fontSize: 10,
    color: '#64748B',
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  table: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tableCellHeader: {
    padding: 8,
    fontSize: 9,
    fontWeight: 'bold',
    color: '#64748B',
    flex: 1,
  },
  tableCell: {
    padding: 8,
    fontSize: 9,
    color: '#334155',
    flex: 1,
  },
  colClient: { flex: 2 },
  textRight: { textAlign: 'right' }
});

const formatCurrency = (amount: number) => {
  return 'Rs. ' + (amount || 0).toLocaleString('en-IN');
};

export default function ProfitabilityDocument({ data, month }: { data: any, month: string }) {
  if (!data) return null;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        
        <View style={styles.header}>
          <Text style={styles.title}>Profitability Report</Text>
          <Text style={styles.subtitle}>Month: {month}</Text>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>Total Revenue</Text>
            <Text style={styles.kpiValue}>{formatCurrency(data.totalRevenue)}</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>Total Costs</Text>
            <Text style={styles.kpiValue}>{formatCurrency(data.totalCost)}</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>Net Profit</Text>
            <Text style={styles.kpiValue}>{formatCurrency(data.netProfit)}</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>Blended Margin</Text>
            <Text style={styles.kpiValue}>{Math.round(data.marginPercent)}%</Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableCellHeader, styles.colClient]}>Client</Text>
            <Text style={[styles.tableCellHeader, styles.textRight]}>Revenue</Text>
            <Text style={[styles.tableCellHeader, styles.textRight]}>Total Cost</Text>
            <Text style={[styles.tableCellHeader, styles.textRight]}>Margin %</Text>
            <Text style={[styles.tableCellHeader, styles.textRight]}>Net Profit</Text>
          </View>
          
          {data.clientDetails?.map((c: any) => (
            <View style={styles.tableRow} key={c.clientId}>
              <Text style={[styles.tableCell, styles.colClient]}>{c.clientName}</Text>
              <Text style={[styles.tableCell, styles.textRight]}>{formatCurrency(c.totalRevenue)}</Text>
              <Text style={[styles.tableCell, styles.textRight]}>{formatCurrency(c.totalCost)}</Text>
              <Text style={[styles.tableCell, styles.textRight]}>{Math.round(c.grossMarginPercent)}%</Text>
              <Text style={[styles.tableCell, styles.textRight]}>{formatCurrency(c.netProfit)}</Text>
            </View>
          ))}
        </View>

      </Page>
    </Document>
  );
}
