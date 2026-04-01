"use client";

import { Subject } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Trash2, ChevronRight, BookOpen, Layers, ClipboardList, Book } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

interface SubjectCardProps {
  subject: Subject;
  onClick: () => void;
  onDelete: () => void;
}

export function SubjectCard({ subject, onClick, onDelete }: SubjectCardProps) {
  const { t } = useTranslation();
  const allItems = subject.taskGroups.flatMap((g) => g.taskItems);
  const total = allItems.length;
  const completed = allItems.filter((i) => i.status === 'completed').length;
  const progressPercent = total === 0 ? 0 : Math.round((completed / total) * 100);

  // Category specific progress
  const getCategoryStats = (type: string) => {
    const items = subject.taskGroups
      .filter(g => g.type === type)
      .flatMap(g => g.taskItems);
    const count = items.length;
    const done = items.filter(i => i.status === 'completed').length;
    const percent = count === 0 ? 0 : Math.round((done / count) * 100);
    return { count, done, percent };
  };

  const assignmentStats = getCategoryStats('Assignment');
  const manualStats = getCategoryStats('Manual Book');

  return (
    <Card 
      className="group cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-l-4 overflow-hidden relative bg-card/80 backdrop-blur-sm"
      style={{ borderLeftColor: subject.color }}
      onClick={onClick}
    >
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <Button 
          variant="secondary" 
          size="icon" 
          className="text-muted-foreground hover:text-destructive h-8 w-8 rounded-full shadow-sm" 
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="h-4 w-4 text-primary" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary/80">Academic Subject</span>
        </div>
        <CardTitle className="text-xl font-black tracking-tight line-clamp-1">{subject.name}</CardTitle>
        {subject.description && (
          <CardDescription className="line-clamp-2 text-xs min-h-[2.5rem] leading-relaxed font-medium">
            {subject.description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Progress */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-end text-sm">
            <span className="font-bold text-muted-foreground text-xs uppercase tracking-tighter">
              {t('overall_progress')}
            </span>
            <span className="font-black text-primary">{progressPercent}%</span>
          </div>
          <Progress value={progressPercent} className="h-2.5 bg-secondary/50" />
        </div>

        {/* Detailed Breakdowns */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="bg-secondary/30 p-2.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase">
              <ClipboardList className="h-3 w-3 text-accent" />
              {t('assignment')}
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs font-bold">{assignmentStats.done}/{assignmentStats.count}</span>
              <span className="text-[10px] font-black text-accent">{assignmentStats.percent}%</span>
            </div>
            <Progress value={assignmentStats.percent} className="h-1 bg-accent/20" />
          </div>
          
          <div className="bg-secondary/30 p-2.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase">
              <Book className="h-3 w-3 text-orange-500" />
              {t('manual_book')}
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs font-bold">{manualStats.done}/{manualStats.count}</span>
              <span className="text-[10px] font-black text-orange-500">{manualStats.percent}%</span>
            </div>
            <Progress value={manualStats.percent} className="h-1 bg-orange-500/20" />
          </div>
        </div>
        
        <div className="flex justify-between items-center pt-2">
          <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-black uppercase tracking-tighter">
            <div className="flex items-center gap-1">
              <Layers className="h-3 w-3" />
              {subject.taskGroups.length} Groups
            </div>
          </div>
          <div className="flex items-center text-[10px] font-black text-primary hover:underline gap-0.5 uppercase tracking-tighter">
            {t('view_details')} <ChevronRight className="h-3.5 w-3.5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
