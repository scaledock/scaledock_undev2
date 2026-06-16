import { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface EmptyStateProps {
  icon: LucideIcon;
  heading: string;
  subtext: string;
  buttonText: string;
  buttonHref?: string;
  onButtonClick?: () => void;
}

export function EmptyState({ icon: Icon, heading, subtext, buttonText, buttonHref, onButtonClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center h-[50vh] border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-[#0F172A]/50">
      <div className="w-16 h-16 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 mb-6 text-slate-400 dark:text-slate-500">
        <Icon size={32} />
      </div>
      <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">{heading}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-8 leading-relaxed">
        {subtext}
      </p>
      {buttonHref ? (
        <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm font-medium">
          <Link href={buttonHref}>{buttonText}</Link>
        </Button>
      ) : (
        <Button onClick={onButtonClick} className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm font-medium">
          {buttonText}
        </Button>
      )}
    </div>
  );
}
