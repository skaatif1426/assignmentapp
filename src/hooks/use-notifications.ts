
"use client";

import { useEffect, useState, useCallback } from "react";
import { TrackerData, TaskItem } from "@/types";
import { isToday, isTomorrow, parseISO, startOfDay, differenceInHours } from "date-fns";

const NOTIFIED_KEY = "trackademy_notified_tasks";
const SMART_REMINDER_THRESHOLD = 5;

export function useNotifications(data: TrackerData) {
  const [permission, setPermission] = useState<NotificationPermission>("default");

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
              "Deadline Approaching",
              `Reminder: "${item.title}" in ${subject.name} is due tomorrow.`,
              `day-before-${taskId}`
            );
            taskNotified.dayBefore = true;
            hasChanged = true;
          }

          // Same Day Morning Reminder (After 8 AM)
          if (isToday(deadline) && now.getHours() >= 8 && !taskNotified.today) {
            sendNotification(
              "Due Today",
              `Action Required: "${item.title}" is due today!`,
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
        "Focus Alert",
        `You have ${pendingCount} pending academic tasks. Time to get some work done!`,
        "smart-reminder"
      );
      notifiedData["smart_reminder_date"] = todayStr;
      hasChanged = true;
    }

    if (hasChanged) {
      localStorage.setItem(NOTIFIED_KEY, JSON.stringify(notifiedData));
    }
  }, [data, permission, sendNotification]);

  useEffect(() => {
    // Initial check
    checkDeadlines();

    // Periodic check every 30 minutes
    const interval = setInterval(checkDeadlines, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [checkDeadlines]);

  return { permission, requestPermission };
}
