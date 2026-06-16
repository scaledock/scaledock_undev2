"use client";

import { useNotifications } from "@/hooks/useNotifications";
import { Bell, Check, BellRing } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export function NotificationsPopover() {
  const { notifications, unreadCount, markAsRead } = useNotifications();

  const handleMarkAsRead = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    markAsRead.mutate({ id });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="relative p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors outline-none">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-h-[400px] overflow-y-auto">
        <DropdownMenuLabel className="flex justify-between items-center">
          <span>Notifications</span>
          {unreadCount > 0 && (
            <Badge variant="secondary" className="text-xs">{unreadCount} unread</Badge>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {!notifications || notifications.length === 0 ? (
          <div className="p-4 py-8 text-center text-sm text-slate-500">
            You're all caught up!
          </div>
        ) : (
          <div className="flex flex-col gap-1 p-1">
            {notifications.map(notif => {
              const url = (notif.metadata as any)?.url || notif.link;
              return (
                <div key={notif.id} className={`flex items-start gap-3 p-3 rounded-md transition-colors ${notif.is_read ? 'bg-white' : 'bg-brand-blue/5'}`}>
                  <div className="mt-0.5">
                    <BellRing className={`w-4 h-4 ${notif.is_read ? 'text-slate-400' : 'text-brand-blue'}`} />
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-semibold ${notif.is_read ? 'text-slate-600' : 'text-slate-900'}`}>
                      {notif.title}
                    </p>
                    <p className={`text-sm mt-0.5 ${notif.is_read ? 'text-slate-500' : 'text-slate-700'}`}>
                      {notif.message}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-slate-400">
                        {notif.created_at ? formatDistanceToNow(new Date(notif.created_at), { addSuffix: true }) : ''}
                      </span>
                      {url && (
                        <Link href={url} className="text-xs text-brand-blue font-medium hover:underline">
                          View Details
                        </Link>
                      )}
                    </div>
                  </div>
                  {!notif.is_read && (
                    <button 
                      onClick={(e) => handleMarkAsRead(notif.id, e)}
                      className="p-1.5 text-slate-400 hover:text-brand-blue hover:bg-brand-blue/10 rounded ml-2"
                      title="Mark as read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Just adding Badge here inline for simplicity if it's not imported above
function Badge({ children, className, variant = "default" }: any) {
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${variant === 'secondary' ? 'bg-slate-100 text-slate-700' : 'bg-brand-blue text-white'} ${className}`}>
      {children}
    </span>
  );
}
