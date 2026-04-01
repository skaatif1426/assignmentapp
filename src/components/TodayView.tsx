"use client";

import { TrackerData, TaskItem, Subject, TaskGroup } from "@/types";
import { useMemo } from "react";
import { format, isToday, isPast, isFuture, addDays, startOfDay, endOfDay, isBefore } from "date-fns";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, AlertCircle, ChevronRight, BookOpen, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface TodayViewProps {
  data: TrackerData;
  onToggleTask: (subjectId: string, groupId: string, itemId: string) => void;
  onSelectSubject: (subjectId: string) => void;
}

interface FlattenedTask extends TaskItem {
  subjectId: string;
  subjectName: string;
  groupId: string;
  groupName: string;
  subjectColor: string;
}

export function TodayView({ data, onToggleTask, onSelectSubject }: TodayViewProps) {
  const focusTasks = useMemo(() => {
    const allTasks: FlattenedTask[] = [];
    const now = new Date();
    const todayEnd = endOfDay(now);
    const horizon = addDays(todayEnd, 5);

    data.subjects.forEach((subject) => {
      subject.taskGroups.forEach((group) => {
        group.taskItems.forEach((item) => {
          // Only include pending tasks with deadlines within the next 5 days or overdue
          if (item.status === 'pending' && item.deadline) {
            const deadlineDate = new Date(item.deadline);
            if (isBefore(deadlineDate, horizon)) {
              allTasks.push({
                ...item,
                subjectId: subject.id,
                subjectName: subject.name,
                groupId: group.id,
                groupName: group.name,
                subjectColor: subject.color || "#ccc",
              });
            }
          }
        });
      });
    });

    // Sort: Overdue -> Today -> Upcoming (by date)
    return allTasks.sort((a, b) => {
      const dateA = new Date(a.deadline!).getTime();
      const dateB = new Date(b.deadline!).getTime();
      return dateA - dateB;
    });
  }, [data]);

  const sections = {
    overdue: focusTasks.filter(t => isPast(new Date(t.deadline!)) && !isToday(new Date(t.deadline!))),
    today: focusTasks.filter(t => isToday(new Date(t.deadline!))),
    upcoming: focusTasks.filter(t => isFuture(new Date(t.deadline!)) && !isToday(new Date(t.deadline!))),
  };

  const renderTaskCard = (task: FlattenedTask, priority: 'overdue' | 'today' | 'upcoming') => (
    <div 
      key={task.id} 
      className="group flex items-center gap-4 p-4 bg-card rounded-2xl border border-transparent hover:border-border hover:shadow-md transition-all animate-in fade-in slide-in-from-left-2"
    >
      <Checkbox 
        checked={task.status === 'completed'} 
        onCheckedChange={() => onToggleTask(task.subjectId, task.groupId, task.id)}
        className="h-6 w-6 border-2 border-primary"
      />
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span 
            className="w-2 h-2 rounded-full shrink-0" 
            style={{ backgroundColor: task.subjectColor }} 
          />
          <button 
            onClick={() => onSelectSubject(task.subjectId)}
            className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground hover:text-primary transition-colors truncate"
          >
            {task.subjectName} • {task.groupName}
          </button>
        </div>
        <h4 className="font-bold text-sm sm:text-base leading-tight truncate">{task.title}</h4>
      </div>

      <div className="flex flex-col items-end shrink-0 gap-1">
        <div className={cn(
          "flex items-center gap-1 text-[10px] font-black uppercase tracking-tighter px-2 py-0.5 rounded-md",
          priority === 'overdue' ? "text-destructive bg-destructive/10" : 
          priority === 'today' ? "text-primary bg-primary/10" : "text-muted-foreground bg-secondary"
        )}>
          {priority === 'overdue' && <AlertCircle className="h-3 w-3" />}
          {priority === 'today' && <Clock className="h-3 w-3" />}
          {priority === 'upcoming' && <Calendar className="h-3 w-3" />}
          {format(new Date(task.deadline!), "MMM d")}
        </div>
      </div>
    </div>
  );

  const hasTasks = focusTasks.length > 0;

  return (
    <div className="max-w-3xl mx-auto space-y-10 py-4">
      <div className="flex flex-col gap-2">
        <h2 className="text-4xl font-black tracking-tighter flex items-center gap-3">
          <Clock className="h-10 w-10 text-primary" />
          Today's Focus
        </h2>
        <p className="text-muted-foreground font-medium">
          {hasTasks 
            ? `You have ${focusTasks.length} tasks requiring immediate attention.`
            : "Your schedule is clear! Take some time to rest or plan ahead."}
        </p>
      </div>

      {!hasTasks ? (
        <Card className="border-dashed bg-card/50 rounded-[2.5rem] py-20">
          <CardContent className="flex flex-col items-center text-center space-y-4">
            <div className="h-20 w-20 bg-green-500/10 flex items-center justify-center rounded-full text-green-500">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <div>
              <h3 className="text-2xl font-black">Everything is up to date!</h3>
              <p className="text-muted-foreground max-w-xs mx-auto mt-2">
                No tasks due in the next 5 days. Add some deadlines to your subjects to see them here.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-12">
          {sections.overdue.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="destructive" className="font-black px-3 py-1 text-[10px] uppercase tracking-widest rounded-lg">
                  Overdue
                </Badge>
                <div className="h-px flex-1 bg-destructive/20" />
              </div>
              <div className="grid gap-3">
                {sections.overdue.map(t => renderTaskCard(t, 'overdue'))}
              </div>
            </div>
          )}

          {sections.today.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className="bg-primary font-black px-3 py-1 text-[10px] uppercase tracking-widest rounded-lg">
                  Due Today
                </Badge>
                <div className="h-px flex-1 bg-primary/20" />
              </div>
              <div className="grid gap-3">
                {sections.today.map(t => renderTaskCard(t, 'today'))}
              </div>
            </div>
          )}

          {sections.upcoming.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="font-black px-3 py-1 text-[10px] uppercase tracking-widest rounded-lg">
                  Next 5 Days
                </Badge>
                <div className="h-px flex-1 bg-border" />
              </div>
              <div className="grid gap-3">
                {sections.upcoming.map(t => renderTaskCard(t, 'upcoming'))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
