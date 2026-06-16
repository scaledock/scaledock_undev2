"use client";

import React, { useState, useEffect } from 'react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { ClientReportPDF } from './ClientReportPDF';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';

export default function DownloadReportButton({ 
  clientName, 
  agencyName, 
  agencyLogo, 
  primaryColor, 
  stats, 
  approvals,
  isAgencySide = false,
  className = ""
}: any) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <Button disabled className={`gap-2 ${className}`}>
        <Loader2 className="w-4 h-4 animate-spin" /> Preparing PDF...
      </Button>
    );
  }

  return (
    <PDFDownloadLink
      document={
        <ClientReportPDF 
          clientName={clientName} 
          agencyName={agencyName} 
          agencyLogo={agencyLogo} 
          primaryColor={primaryColor} 
          stats={stats} 
          approvals={approvals}
          isAgencySide={isAgencySide}
        />
      }
      fileName={`${clientName.replace(/\s+/g, '_')}_Report.pdf`}
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 gap-2 ${className}`}
    >
      {({ blob, url, loading, error }) =>
        loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Generating PDF...
          </>
        ) : (
          <>
            <Download className="w-4 h-4" /> Export Full Report
          </>
        )
      }
    </PDFDownloadLink>
  );
}
