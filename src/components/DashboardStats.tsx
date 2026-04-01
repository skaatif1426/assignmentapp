"use client";

import { TrackerData } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, CheckCircle2, Clock, Layers, BarChart3 } from "lucide-react";

interface DashboardStatsProps {
  data: TrackerData;
}

export function DashboardStats({ data }: DashboardStatsProps) {
  const totalSubjects = data.subjects.length;
  const totalGroups = data.subjects.reduce((acc, s) => acc + s.taskGroups.length, 0);
  
  const allTasks = data.subjects.flatMap(s => s.taskGroups.flatMap(g => g.taskItems));
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter(t => t.status === 'completed').length;
  const pendingTasks = totalTasks - completedTasks;

  const stats = [
    {
      label: "Subjects",
      value: totalSubjects,
      icon: <BookOpen className="h-5 w-5 text-primary" />,
      color: "bg-primary/10",
    },
    {
      label: "Task Groups",
      value: totalGroups,
      icon: <Layers className="h-5 w-5 text-accent" />,
      color: "bg-accent/10",
    },
    {
      label: "Completed",
      value: completedTasks,
      icon: <CheckCircle2 className="h-5 w-5 text-green-500" />,
      color: "bg-green-500/10",
    },
    {
      label: "Pending",
      value: pendingTasks,
      icon: <Clock className="h-5 w-5 text-orange-500" />,
      color: "bg-orange-500/10",
    },
  ];

  if (totalSubjects === 0) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {stats.map((stat, idx) => (
        <Card key={idx} className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center gap-4">
            <div className={`p-2 rounded-xl ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-tight">{stat.label}</p>
              <p className="text-2xl font-black">{stat.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
