"use client";

import { Subject } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Trash2, ChevronRight, BookOpen, Layers } from "lucide-react";

interface SubjectCardProps {
  subject: Subject;
  onClick: () => void;
  onDelete: () => void;
}

export function SubjectCard({ subject, onClick, onDelete }: SubjectCardProps) {
  const allItems = subject.taskGroups.flatMap((g) => g.taskItems);
  const total = allItems.length;
  const completed = allItems.filter((i) => i.status === 'completed').length;
  const progressPercent = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <Card 
      className="group cursor-pointer hover:shadow-md transition-all duration-300 border-l-4 overflow-hidden relative"
      style={{ borderLeftColor: subject.color }}
      onClick={onClick}
    >
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-muted-foreground hover:text-destructive h-8 w-8" 
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-primary/80">Subject</span>
          </div>
        </div>
        <CardTitle className="text-xl font-bold tracking-tight line-clamp-1">{subject.name}</CardTitle>
        {subject.description && (
          <CardDescription className="line-clamp-2 text-xs min-h-[2.5rem] leading-relaxed">
            {subject.description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">
          <div className="flex items-center gap-1">
            <Layers className="h-3 w-3" />
            {subject.taskGroups.length} Groups
          </div>
          <div className="flex items-center gap-1">
            <BookOpen className="h-3 w-3" />
            {total} Total Tasks
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-end text-sm">
            <span className="font-medium text-muted-foreground">
              {total === 0 ? "No tasks" : `${completed} / ${total} tasks`}
            </span>
            <span className="font-bold text-primary">{progressPercent}%</span>
          </div>
          <Progress value={progressPercent} className="h-2 bg-secondary" />
        </div>
        
        <div className="flex justify-end pt-2">
          <div className="flex items-center text-xs font-medium text-primary hover:underline gap-1">
            Manage Study Plan <ChevronRight className="h-3 w-3" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
