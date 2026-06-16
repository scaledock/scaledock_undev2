"use client";

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import ProfitabilityDocument from './ProfitabilityDocument';

export default function ProfitabilityReportDownloader({ data, month }: { data: any, month: string }) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <Button variant="outline" className="gap-2" disabled>
        <Download className="w-4 h-4" />
        Loading...
      </Button>
    );
  }

  return (
    <div className="inline-block">
      <PDFDownloadLink
        document={<ProfitabilityDocument data={data} month={month} />}
        fileName={`Profitability_Report_${month}.pdf`}
      >
        {({ loading }: any) => (
          <Button variant="outline" className="gap-2" disabled={loading}>
            <Download className="w-4 h-4" />
            {loading ? 'Generating...' : 'Export PDF'}
          </Button>
        )}
      </PDFDownloadLink>
    </div>
  );
}
