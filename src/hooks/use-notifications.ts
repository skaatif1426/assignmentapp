"use client";

import { useEffect, useState, useCallback } from "react";
import { TrackerData } from "@/types";
import { isToday, isTomorrow, parseISO, startOfDay } from "date-fns";
import { useTranslation } from "@/hooks/use-translation";

const NOTIFIED_KEY = "trackademy_notified_tasks";
const SMART_REMINDER_THRESHOLD = 5;

export function useNotifications(data: TrackerData) {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const { t } = useTranslation();

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = async () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      const res = await Notification.requestPermission();
      setPermission(res);
      return res;
    }
    return "denied";
  };

  const sendNotification = useCallback((title: string, body: string, tag: string) => {
    if (permission === "granted") {
      new Notification(title, { body, tag, icon: "/favicon.ico" });
    }
  }, [permission]);

  const checkDeadlines = useCallback(() => {
    if (permission !== "granted") return;

    const notifiedData = JSON.parse(localStorage.getItem(NOTIFIED_KEY) || "{}");
    const now = new Date();
    let hasChanged = false;

    let pendingCount = 0;

    data.subjects.forEach((subject) => {
      subject.taskGroups.forEach((group) => {
        group.taskItems.forEach((item) => {
          if (item.status === "completed" || !item.deadline) return;

          pendingCount++;
          const deadline = parseISO(item.deadline);
          const taskId = item.id;
          const taskNotified = notifiedData[taskId] || { dayBefore: false, today: false };

          // 1 Day Before Reminder
          if (isTomorrow(deadline) && !taskNotified.dayBefore) {
            sendNotification(
              t('deadline_approaching'),
              t('due_tomorrow_remind', { title: item.title, subject: subject.name }),
              `day-before-${taskId}`
            );
            taskNotified.dayBefore = true;
            hasChanged = true;
          }

          // Same Day Morning Reminder (After 8 AM)
          if (isToday(deadline) && now.getHours() >= 8 && !taskNotified.today) {
            sendNotification(
              t('due_today_alert'),
              t('due_today_body_remind', { title: item.title }),
              `today-${taskId}`
            );
            taskNotified.today = true;
            hasChanged = true;
          }

          notifiedData[taskId] = taskNotified;
        });
      });
    });

    // Smart Reminder for high workload
    const lastSmartReminder = notifiedData["smart_reminder_date"];
    const todayStr = startOfDay(now).toISOString();
    
    if (pendingCount >= SMART_REMINDER_THRESHOLD && lastSmartReminder !== todayStr) {
      sendNotification(
        t('focus_alert'),
        t('smart_reminder_body', { count: pendingCount }),
        "smart-reminder"
      );
      notifiedData["smart_reminder_date"] = todayStr;
      hasChanged = true;
    }

    if (hasChanged) {
      localStorage.setItem(NOTIFIED_KEY, JSON.stringify(notifiedData));
    }
  }, [data, permission, sendNotification, t]);

  useEffect(() => {
    // Initial check
    checkDeadlines();

    // Periodic check every 30 minutes
    const interval = setInterval(checkDeadlines, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [checkDeadlines]);

  return { permission, requestPermission };
}