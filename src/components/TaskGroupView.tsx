"use client";

import { Subject, TaskGroup } from "@/types";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Plus, Trash2, LayoutGrid, FileText, ChevronDown, ChevronRight, Wand2 } from "lucide-react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { AIAssistantDialog } from "@/components/AIAssistantDialog";

interface TaskGroupViewProps {
  subject: Subject;
  onAddTaskGroup: (name: string) => void;
  onDeleteTaskGroup: (groupId: string) => void;
  onAddTaskItem: (groupId: string, description: string) => void;
  onToggleTaskItem: (groupId: string, itemId: string) => void;
  onDeleteTaskItem: (groupId: string, itemId: string) => void;
  onImportAI: (groups: any[]) => void;
}

export function TaskGroupView({
  subject,
  onAddTaskGroup,
  onDeleteTaskGroup,
  onAddTaskItem,
  onToggleTaskItem,
  onDeleteTaskItem,
  onImportAI,
}: TaskGroupViewProps) {
  const [newGroupName, setNewGroupName] = useState("");
  const [activeItemDescription, setActiveItemDescription] = useState<{ [key: string]: string }>({});

  const handleAddGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGroupName.trim()) {
      onAddTaskGroup(newGroupName);
      setNewGroupName("");
    }
  };

  const handleAddItem = (groupId: string) => {
    const desc = activeItemDescription[groupId];
    if (desc?.trim()) {
      onAddTaskItem(groupId, desc);
      setActiveItemDescription({ ...activeItemDescription, [groupId]: "" });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">{subject.name}</h1>
          <p className="text-muted-foreground mt-1">{subject.description || "Academic Subject Breakdown"}</p>
        </div>
        <div className="flex gap-2">
          <AIAssistantDialog 
            subjectName={subject.name} 
            onImport={onImportAI} 
          />
        </div>
      </div>

      <div className="grid gap-6">
        <div className="bg-card rounded-xl p-4 border shadow-sm flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleAddGroup} className="flex-1 flex gap-2">
            <Input 
              placeholder="Add a new task group (e.g., 'Assignments', 'Research')..." 
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              className="bg-background"
            />
            <Button type="submit" className="shrink-0 bg-primary hover:bg-primary/90">
              <Plus className="h-4 w-4 mr-2" /> Add Group
            </Button>
          </form>
        </div>

        <Accordion type="multiple" defaultValue={subject.taskGroups.map(g => g.id)} className="space-y-4">
          {subject.taskGroups.map((group) => {
            const total = group.taskItems.length;
            const completed = group.taskItems.filter(i => i.completed).length;
            const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

            return (
              <AccordionItem key={group.id} value={group.id} className="bg-card border rounded-xl overflow-hidden shadow-sm px-4">
                <div className="flex items-center justify-between py-2 group/header">
                  <AccordionTrigger className="flex-1 hover:no-underline py-4">
                    <div className="flex flex-col items-start gap-1">
                      <div className="flex items-center gap-2">
                        <LayoutGrid className="h-4 w-4 text-accent" />
                        <span className="font-bold text-lg">{group.name}</span>
                        <span className="text-xs font-medium text-muted-foreground ml-2">
                          {completed} / {total} items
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
                  <div className="space-y-3 pl-4 border-l-2 border-muted ml-2">
                    {group.taskItems.map((item, index) => (
                      <div key={item.id} className="flex items-center justify-between group/item p-2 hover:bg-secondary/30 rounded-lg transition-colors">
                        <div className="flex items-center gap-3">
                          <Checkbox 
                            id={item.id} 
                            checked={item.completed} 
                            onCheckedChange={() => onToggleTaskItem(group.id, item.id)}
                            className="h-5 w-5 border-2 border-primary data-[state=checked]:bg-primary"
                          />
                          <div className="flex flex-col">
                            <label 
                              htmlFor={item.id}
                              className={`text-sm font-medium cursor-pointer ${item.completed ? 'line-through text-muted-foreground' : ''}`}
                            >
                              <span className="text-accent font-bold mr-2">{index + 1}.</span>
                              {item.description}
                            </label>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 opacity-0 group-hover/item:opacity-100 text-muted-foreground hover:text-destructive"
                          onClick={() => onDeleteTaskItem(group.id, item.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    
                    <div className="flex gap-2 pt-2">
                      <Input 
                        placeholder="Add specific task..." 
                        className="h-9 text-sm"
                        value={activeItemDescription[group.id] || ""}
                        onChange={(e) => setActiveItemDescription({ ...activeItemDescription, [group.id]: e.target.value })}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddItem(group.id)}
                      />
                      <Button size="sm" onClick={() => handleAddItem(group.id)}>
                        <Plus className="h-4 w-4 mr-1" /> Add Item
                      </Button>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
        
        {subject.taskGroups.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-card/50 border border-dashed rounded-3xl">
            <div className="h-16 w-16 bg-secondary flex items-center justify-center rounded-full text-primary">
              <LayoutGrid className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold">No Task Groups Yet</h3>
              <p className="text-muted-foreground max-w-xs mx-auto">
                Break down your subject into groups like 'Assignments', 'Readings', or 'Exam Prep'.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}