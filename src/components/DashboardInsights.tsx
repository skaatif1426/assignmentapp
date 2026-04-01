"use client";

import { TrackerData } from "@/types";
import { useMemo } from "react";
import { isTomorrow, parseISO, isPast, isToday } from "date-fns";
import { Lightbulb, AlertTriangle, CheckCircle2, TrendingUp, BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface DashboardInsightsProps {
  data: TrackerData;
}

export function DashboardInsights({ data }: DashboardInsightsProps) {
  const insights = useMemo(() => {
    const list: { text: string; icon: React.ReactNode; type: 'info' | 'warning' | 'success' }[] = [];
    const now = new Date();

    // 1. Check for tasks due tomorrow
    let dueTomorrowCount = 0;
    data.subjects.forEach(s => 
      s.taskGroups.forEach(g => 
        g.taskItems.forEach(i => {
          if (i.status === 'pending' && i.deadline && isTomorrow(parseISO(i.deadline))) {
            dueTomorrowCount++;
          }
        })
      )
    );

    if (dueTomorrowCount > 0) {
      list.push({
        text: `Focus alert: You have ${dueTomorrowCount} ${dueTomorrowCount === 1 ? 'task' : 'tasks'} due tomorrow.`,
        icon: <AlertTriangle className="h-4 w-4 text-orange-500" />,
        type: 'warning'
      });
    }

    // 2. Specific Subject Progress (Assignments)
    data.subjects.forEach(subject => {
      const assignments = subject.taskGroups
        .filter(g => g.type === 'Assignment')
        .flatMap(g => g.taskItems);
      
      const total = assignments.length;
      const completed = assignments.filter(a => a.status === 'completed').length;

      if (total > 0 && completed < total && completed > 0) {
        list.push({
          text: `Progress update: You've completed ${completed}/${total} assignments in ${subject.name}.`,
          icon: <TrendingUp className="h-4 w-4 text-primary" />,
          type: 'info'
        });
      }
    });

    // 3. Manual Book Logic (Behind Schedule)
    data.subjects.forEach(subject => {
      const manualGroups = subject.taskGroups.filter(g => g.type === 'Manual Book');
      let isBehind = false;
      
      manualGroups.forEach(g => {
        g.taskItems.forEach(i => {
          if (i.status === 'pending' && i.deadline && isPast(parseISO(i.deadline)) && !isToday(parseISO(i.deadline))) {
            isBehind = true;
          }
        });
      });

      if (isBehind) {
        list.push({
          text: `Schedule alert: Manual work in ${subject.name} is behind schedule.`,
          icon: <AlertTriangle className="h-4 w-4 text-destructive" />,
          type: 'warning'
        });
      }
    });

    // 4. Completed Today Encouragement
    let completedToday = 0;
    data.subjects.forEach(s => 
      s.taskGroups.forEach(g => 
        g.taskItems.forEach(i => {
          if (i.status === 'completed' && i.createdAt && isToday(parseISO(i.createdAt))) {
            // Note: In a real app we'd use a dedicated 'completedAt' field, but we'll use this for now
            completedToday++;
          }
        })
      )
    );

    if (completedToday > 2) {
      list.push({
        text: `Great job! You've finished ${completedToday} tasks today. Keep the momentum!`,
        icon: <CheckCircle2 className="h-4 w-4 text-green-500" />,
        type: 'success'
      });
    }

    // 5. General Subject Overview
    if (data.subjects.length > 0 && list.length === 0) {
      list.push({
        text: "Your academic profile is looking stable. Ready to add a new challenge?",
        icon: <BookOpen className="h-4 w-4 text-primary" />,
        type: 'info'
      });
    }

    return list.slice(0, 3); // Limit to top 3 insights
  }, [data]);

  if (data.subjects.length === 0) return null;

  return (
    <div className="space-y-3 mb-8">
      <div className="flex items-center gap-2 px-1">
        <Lightbulb className="h-4 w-4 text-accent" />
        <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Smart Insights</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {insights.map((insight, idx) => (
          <Card key={idx} className={cn(
            "border-none shadow-sm overflow-hidden",
            insight.type === 'warning' ? "bg-orange-500/5" : 
            insight.type === 'success' ? "bg-green-500/5" : "bg-primary/5"
          )}>
            <CardContent className="p-4 flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {insight.icon}
              </div>
              <p className="text-sm font-bold leading-tight tracking-tight">
                {insight.text}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
