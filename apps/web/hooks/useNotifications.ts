"use client";

import { useEffect } from "react";
import { trpc } from "@/lib/trpc/client";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { getQueryKey } from "@trpc/react-query";
import { useAuth } from "@clerk/nextjs";

export function useNotifications() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  const getNotificationsKey = getQueryKey(trpc.tasks.getNotifications, undefined, 'query');

  const { data: notifications = [], isLoading, refetch } = trpc.tasks.getNotifications.useQuery(undefined, {
    enabled: !!userId,
  });

  const markAsRead = trpc.tasks.markNotificationAsRead.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: getNotificationsKey });
    },
  });

  // Calculate unread count
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    if (!userId) return;

    // Supabase Realtime subscription
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: '*', // INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload: any) => {
          console.log('Realtime Notification Payload:', payload);
          // Refetch TRPC query on any change to this user's notifications
          refetch();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, refetch]);

  return {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    refetch,
  };
}
