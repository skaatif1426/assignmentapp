"use client";

import { Subject, TaskGroup, TaskGroupType, TaskItem } from "@/types";
import { useState } from "react";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Plus, Trash2, LayoutGrid, BookOpen, FileText, ClipboardList, Filter, SortAsc, CheckCircle2, Circle } from "lucide-react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { AIAssistantDialog } from "@/components/AIAssistantDialog";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TaskItemRow } from "./TaskItemRow";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";

interface TaskGroupViewProps {
  subject: Subject;
  onAddTaskGroup: (name: string, type: TaskGroupType) => void;
  onDeleteTaskGroup: (groupId: string) => void;
  onAddTaskItem: (groupId: string, title: string) => void;
  onUpdateTaskItem: (groupId: string, itemId: string, updates: Partial<TaskItem>) => void;
  onToggleTaskItem: (groupId: string, itemId: string) => void;
  onDeleteTaskItem: (groupId: string, itemId: string) => void;
  onImportAI: (groups: any[]) => void;
}

type SortOption = 'number' | 'deadline' | 'status';
type FilterOption = 'all' | 'pending' | 'completed';

export function TaskGroupView({
  subject,
  onAddTaskGroup,
  onDeleteTaskGroup,
  onAddTaskItem,
  onUpdateTaskItem,
  onToggleTaskItem,
  onDeleteTaskItem,
  onImportAI,
}: TaskGroupViewProps) {
  const { t } = useTranslation();
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupType, setNewGroupType] = useState<TaskGroupType>("Custom");
  const [activeItemTitle, setActiveItemTitle] = useState<{ [key: string]: string }>({});
  
  const [sortBy, setSortBy] = useState<SortOption>('number');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');

  const handleAddGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGroupName.trim()) {
      onAddTaskGroup(newGroupName, newGroupType);
      setNewGroupName("");
      setNewGroupType("Custom");
    }
  };

  const handleAddItem = (groupId: string) => {
    const title = activeItemTitle[groupId];
    if (title?.trim()) {
      onAddTaskItem(groupId, title);
      setActiveItemTitle({ ...activeItemTitle, [groupId]: "" });
    }
  };

  const getGroupIcon = (type: TaskGroupType) => {
    switch (type) {
      case 'Assignment': return <ClipboardList className="h-4 w-4" />;
      case 'Manual Book': return <BookOpen className="h-4 w-4" />;
      case 'Journal': return <FileText className="h-4 w-4" />;
      default: return <LayoutGrid className="h-4 w-4" />;
    }
  };

  const renderTaskItems = (group: TaskGroup) => {
    let tasks = [...group.taskItems];

    if (filterBy === 'pending') tasks = tasks.filter(t => t.status === 'pending');
    if (filterBy === 'completed') tasks = tasks.filter(t => t.status === 'completed');

    tasks.sort((a, b) => {
      if (sortBy === 'number') return a.taskNumber - b.taskNumber;
      if (sortBy === 'status') return a.status === b.status ? 0 : a.status === 'completed' ? 1 : -1;
      if (sortBy === 'deadline') {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      }
      return 0;
    });

    return tasks.map((item) => (
      <TaskItemRow 
        key={item.id}
        item={item}
        groupType={group.type}
        onToggle={() => onToggleTaskItem(group.id, item.id)}
        onDelete={() => onDeleteTaskItem(group.id, item.id)}
        onUpdate={(updates) => onUpdateTaskItem(group.id, item.id, updates)}
      />
    ));
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">{subject.name}</h1>
          <p className="text-muted-foreground mt-1">{subject.description || "Academic Subject Breakdown"}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-secondary/30 p-1 rounded-lg">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 text-xs gap-1">
                  <Filter className="h-3.5 w-3.5" /> {t('filter')}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{t('filter')}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setFilterBy('all')} className="flex items-center gap-2">
                  <LayoutGrid className="h-4 w-4" /> {t('all_tasks')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterBy('pending')} className="flex items-center gap-2">
                  <Circle className="h-4 w-4 text-orange-500" /> {t('stats_pending')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterBy('completed')} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" /> {t('stats_completed')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 text-xs gap-1">
                  <SortAsc className="h-3.5 w-3.5" /> {t('sort')}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{t('sort')}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setSortBy('number')}>Task Number</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy('deadline')}>Deadline</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy('status')}>Status</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <AIAssistantDialog 
            subjectName={subject.name} 
            onImport={onImportAI} 
          />
        </div>
      </div>

      <div className="grid gap-6">
        <div className="bg-card rounded-xl p-4 border shadow-sm flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleAddGroup} className="flex-1 flex flex-col sm:flex-row gap-2">
            <Input 
              placeholder={t('group_name_placeholder')} 
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              className="bg-background flex-1"
            />
            <Select value={newGroupType} onValueChange={(v) => setNewGroupType(v as TaskGroupType)}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder={t('group_type')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Assignment">{t('assignment')}</SelectItem>
                <SelectItem value="Manual Book">{t('manual_book')}</SelectItem>
                <SelectItem value="Journal">{t('journal')}</SelectItem>
                <SelectItem value="Custom">{t('custom')}</SelectItem>
              </SelectContent>
            </Select>
            <Button type="submit" className="shrink-0 bg-primary hover:bg-primary/90">
              <Plus className="h-4 w-4 mr-2" /> {t('add_group')}
            </Button>
          </form>
        </div>

        <Accordion type="multiple" defaultValue={subject.taskGroups.map(g => g.id)} className="space-y-4">
          {subject.taskGroups.map((group) => {
            const total = group.taskItems.length;
            const completed = group.taskItems.filter(i => i.status === 'completed').length;
            const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

            return (
              <AccordionItem key={group.id} value={group.id} className="bg-card border rounded-xl overflow-hidden shadow-sm px-4">
                <div className="flex items-center justify-between py-2 group/header">
                  <AccordionTrigger className="flex-1 hover:no-underline py-4">
                    <div className="flex flex-col items-start gap-1 text-left w-full">
                      <div className="flex items-center gap-2 flex-wrap w-full">
                        <span className="text-accent">{getGroupIcon(group.type)}</span>
                        <span className="font-bold text-lg">{group.name}</span>
                        <Badge variant="secondary" className="text-[10px] py-0 h-5">
                          {t(group.type.toLowerCase() as any)}
                        </Badge>
                        <span className="text-xs font-medium text-muted-foreground ml-auto pr-4">
                          {completed} / {total} tasks
                        </span>
                      </div>
                      <div className="w-full sm:w-64 mt-2">
                        <Progress value={progress} className="h-1.5" />
                      </div>
                    </div>
                  </AccordionTrigger>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="opacity-0 group-hover/header:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                    onClick={(e) => { e.stopPropagation(); onDeleteTaskGroup(group.id); }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <AccordionContent className="pb-6 pt-2">
                  <div className="space-y-1 pl-4 border-l-2 border-muted ml-2">
                    {group.taskItems.length > 0 ? (
                      renderTaskItems(group)
                    ) : (
                      <p className="text-xs text-muted-foreground italic py-4">{t('no_tasks')}</p>
                    )}
                    
                    <div className="flex gap-2 pt-4 px-3">
                      <Input 
                        placeholder={t('add_task_placeholder')} 
                        className="h-9 text-sm"
                        value={activeItemTitle[group.id] || ""}
                        onChange={(e) => setActiveItemTitle({ ...activeItemTitle, [group.id]: e.target.value })}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddItem(group.id)}
                      />
                      <Button size="sm" onClick={() => handleAddItem(group.id)}>
                        <Plus className="h-4 w-4 mr-1" /> {t('add')}
                      </Button>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </div>
    </div>
  );
}
