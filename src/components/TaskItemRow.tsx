"use client";

import { TaskItem, TaskGroupType } from "@/types";
import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Trash2, Calendar as CalendarIcon, Edit2, Check, X, BookOpen } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface TaskItemRowProps {
  item: TaskItem;
  groupType: TaskGroupType;
  onToggle: () => void;
  onDelete: () => void;
  onUpdate: (updates: Partial<TaskItem>) => void;
}

export function TaskItemRow({ item, groupType, onToggle, onDelete, onUpdate }: TaskItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const [showPages, setShowPages] = useState(false);

  const handleSaveTitle = () => {
    if (editTitle.trim()) {
      onUpdate({ title: editTitle.trim() });
      setIsEditing(false);
    }
  };

  const handleCancelTitle = () => {
    setEditTitle(item.title);
    setIsEditing(false);
  };

  return (
    <div className="flex flex-col gap-2 p-3 hover:bg-secondary/30 rounded-lg transition-colors group/item border border-transparent hover:border-border">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1">
          <Checkbox 
            id={item.id} 
            checked={item.status === 'completed'} 
            onCheckedChange={onToggle}
            className="h-5 w-5 border-2 border-primary data-[state=checked]:bg-primary shrink-0"
          />
          
          <div className="flex-1">
            {isEditing ? (
              <div className="flex items-center gap-2">
                <Input 
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="h-8 text-sm"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveTitle();
                    if (e.key === 'Escape') handleCancelTitle();
                  }}
                />
                <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600" onClick={handleSaveTitle}>
                  <Check className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={handleCancelTitle}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-accent font-bold text-sm shrink-0">#{item.taskNumber}</span>
                <label 
                  htmlFor={item.id}
                  className={cn(
                    "text-sm font-semibold cursor-pointer transition-all line-clamp-1",
                    item.status === 'completed' ? 'line-through text-muted-foreground opacity-70' : ''
                  )}
                >
                  {item.title}
                </label>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 opacity-0 group-hover/item:opacity-100 transition-opacity"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit2 className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className={cn(
                  "h-8 px-2 text-[10px] font-medium transition-colors",
                  item.deadline ? "text-primary bg-primary/5" : "text-muted-foreground"
                )}
              >
                <CalendarIcon className="h-3 w-3 mr-1" />
                {item.deadline ? format(new Date(item.deadline), "MMM d") : "Set Deadline"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={item.deadline ? new Date(item.deadline) : undefined}
                onSelect={(date) => onUpdate({ deadline: date?.toISOString() })}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover/item:opacity-100 transition-opacity"
            onClick={onDelete}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {groupType === 'Manual Book' && (
        <div className="ml-8 flex items-center gap-4">
          {!showPages && !item.currentPage && !item.totalPages ? (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-[10px] h-6 px-2 text-accent"
              onClick={() => setShowPages(true)}
            >
              <BookOpen className="h-3 w-3 mr-1" /> Add Page Progress
            </Button>
          ) : (
            <div className="flex items-center gap-2 bg-secondary/20 p-1.5 rounded-md">
              <span className="text-[10px] font-bold uppercase text-muted-foreground">Pages:</span>
              <Input 
                type="number" 
                placeholder="Start" 
                value={item.currentPage || ""}
                onChange={(e) => onUpdate({ currentPage: parseInt(e.target.value) || 0 })}
                className="h-6 w-14 text-[10px] p-1"
              />
              <span className="text-[10px]">to</span>
              <Input 
                type="number" 
                placeholder="End" 
                value={item.totalPages || ""}
                onChange={(e) => onUpdate({ totalPages: parseInt(e.target.value) || 0 })}
                className="h-6 w-14 text-[10px] p-1"
              />
              {(item.currentPage && item.totalPages) ? (
                <span className="text-[10px] font-bold text-primary">
                  {item.totalPages - item.currentPage + 1} pages
                </span>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
