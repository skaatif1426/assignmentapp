"use client";

import { useTracker } from "@/hooks/use-tracker";
import { useNotifications } from "@/hooks/use-notifications";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { Bell, BellOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";

export function NotificationHandler() {
  const { t } = useTranslation();
  const { data, isLoaded } = useTracker();
  const { permission, requestPermission } = useNotifications(data);
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isLoaded) return null;

  const handleRequest = async () => {
    const result = await requestPermission();
    if (result === "granted") {
      toast({
        title: t('notifications_enabled'),
        description: t('reminders_body'),
      });
    } else {
      toast({
        title: t('permission_denied'),
        description: t('enable_settings'),
        variant: "destructive",
      });
    }
  };

  if (permission === "granted") return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4">
      <Button 
        onClick={handleRequest}
        className="rounded-full h-12 w-12 shadow-2xl bg-accent hover:bg-accent/90 flex items-center justify-center p-0"
        title="Enable Reminders"
      >
        {permission === "denied" ? <BellOff className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
      </Button>
    </div>
  );
}
