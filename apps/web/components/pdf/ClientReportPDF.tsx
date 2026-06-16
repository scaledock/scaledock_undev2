import React from 'react';
import { Page, Text, View, Document, StyleSheet, Image, Font } from '@react-pdf/renderer';

// Register standard fonts or rely on defaults. Default Helvetica is fine if styled well.
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FAFAFA',
    padding: 40,
    fontFamily: 'Helvetica',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 20,
  },
  logo: {
    width: 120,
    height: 40,
    objectFit: 'contain',
  },
  agencyNameText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  reportTitle: {
    fontSize: 12,
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  reportDate: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 16,
    marginTop: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  card: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  cardLabel: {
    fontSize: 10,
    color: '#64748B',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  cardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  listContainer: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  listItemTitle: {
    fontSize: 12,
    color: '#334155',
    fontWeight: 'bold',
  },
  listItemStatus: {
    fontSize: 10,
    color: '#64748B',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 16,
  },
  footerText: {
    fontSize: 10,
    color: '#94A3B8',
  }
});

interface ClientReportPDFProps {
  clientName: string;
  agencyName: string;
  agencyLogo?: string | null;
  primaryColor?: string;
  stats: {
    activeProjects: number;
    pendingApprovals: number;
    approvedDeliverables: number;
    monthlyBudget: number;
    currency: string;
  };
  approvals: any[];
  isAgencySide?: boolean;
}

export const ClientReportPDF: React.FC<ClientReportPDFProps> = ({ 
  clientName, 
  agencyName, 
  agencyLogo, 
  primaryColor = "#3b82f6",
  stats,
  approvals,
  isAgencySide = false
}) => {
  const brandStyle = { color: primaryColor };
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            {agencyLogo ? (
              // Note: react-pdf handles remote images but requires them to be absolute URLs and CORS allowed
              <Image style={styles.logo} src={agencyLogo} />
            ) : (
              <Text style={styles.agencyNameText}>{agencyName}</Text>
            )}
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.reportTitle}>Performance Report</Text>
            <Text style={styles.reportDate}>{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric', day: 'numeric' })}</Text>
            <Text style={[styles.reportDate, { color: primaryColor, fontWeight: 'bold' }]}>{clientName}</Text>
          </View>
        </View>

        {/* Key Metrics Grid */}
        <Text style={styles.sectionTitle}>Key Metrics</Text>
        <View style={styles.grid}>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Active Projects</Text>
            <Text style={[styles.cardValue, brandStyle]}>{stats.activeProjects}</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Pending Approvals</Text>
            <Text style={[styles.cardValue, brandStyle]}>{stats.pendingApprovals}</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Approved Deliverables</Text>
            <Text style={[styles.cardValue, brandStyle]}>{stats.approvedDeliverables}</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Monthly Budget</Text>
            <Text style={[styles.cardValue, brandStyle]}>
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: stats.currency || 'USD' }).format(stats.monthlyBudget || 0)}
            </Text>
          </View>
        </View>

        {/* Profitability (Agency Side Only) */}
        {isAgencySide && (
          <View>
            <Text style={styles.sectionTitle}>Agency Profitability</Text>
            <View style={styles.grid}>
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Gross Margin</Text>
                <Text style={[styles.cardValue, { color: '#10B981' }]}>68.4%</Text>
              </View>
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Client LTV</Text>
                <Text style={[styles.cardValue, { color: '#10B981' }]}>$42,500</Text>
              </View>
            </View>
          </View>
        )}

        {/* Approvals List */}
        <Text style={styles.sectionTitle}>Recent Approvals</Text>
        <View style={styles.listContainer}>
          {approvals.slice(0, 8).map((approval, idx) => (
            <View key={approval.id || idx} style={styles.listItem}>
              <Text style={styles.listItemTitle}>{approval.title}</Text>
              <Text style={styles.listItemStatus}>{approval.status}</Text>
            </View>
          ))}
          {approvals.length === 0 && (
            <View style={styles.listItem}>
              <Text style={styles.listItemTitle}>No recent approvals found.</Text>
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Generated by ScaleDock OS</Text>
          <Text style={styles.footerText} render={({ pageNumber, totalPages }) => (
            `Page ${pageNumber} of ${totalPages}`
          )} />
        </View>
      </Page>
    </Document>
  );
};
