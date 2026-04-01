"use client";

import { useState, useEffect } from "react";
import { Subject, TaskGroup, TaskItem, TrackerData, TaskGroupType, TaskStatus } from "@/types";

const STORAGE_KEY = "trackademy_data";

export function useTracker() {
  const [data, setData] = useState<TrackerData>({ subjects: [] });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const migratedSubjects = parsed.subjects.map((s: Subject) => ({
          ...s,
          taskGroups: s.taskGroups.map((g: TaskGroup) => ({
            ...g,
            lastTaskNumber: g.lastTaskNumber ?? (g.taskItems.length > 0 
              ? Math.max(...g.taskItems.map(i => i.taskNumber)) 
              : 0)
          }))
        }));
        setData({ subjects: migratedSubjects });
      } catch (e) {
        console.error("Failed to parse stored data", e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data, isLoaded]);

  const addSubject = (name: string, description?: string) => {
    const newSubject: Subject = {
      id: crypto.randomUUID(),
      name,
      description,
      taskGroups: [],
      color: `hsl(${Math.floor(Math.random() * 360)}, 70%, 50%)`,
    };
    setData((prev) => ({ ...prev, subjects: [...prev.subjects, newSubject] }));
  };

  const deleteSubject = (id: string) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
    }));
  };

  const addTaskGroup = (subjectId: string, name: string, type: TaskGroupType = 'Custom') => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => {
        if (s.id !== subjectId) return s;
        const newGroup: TaskGroup = {
          id: crypto.randomUUID(),
          name,
          type,
          taskItems: [],
          lastTaskNumber: 0,
        };
        return { ...s, taskGroups: [...s.taskGroups, newGroup] };
      }),
    }));
  };

  const deleteTaskGroup = (subjectId: string, groupId: string) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => {
        if (s.id !== subjectId) return s;
        return {
          ...s,
          taskGroups: s.taskGroups.filter((g) => g.id !== groupId),
        };
      }),
    }));
  };

  const addTaskItem = (subjectId: string, groupId: string, title: string, deadline?: string) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => {
        if (s.id !== subjectId) return s;
        return {
          ...s,
          taskGroups: s.taskGroups.map((g) => {
            if (g.id !== groupId) return g;
            
            const nextTaskNumber = g.lastTaskNumber + 1;
            
            const newItem: TaskItem = {
              id: crypto.randomUUID(),
              taskNumber: nextTaskNumber,
              title,
              status: 'pending',
              deadline,
              createdAt: new Date().toISOString(),
            };
            return { 
              ...g, 
              taskItems: [...g.taskItems, newItem],
              lastTaskNumber: nextTaskNumber 
            };
          }),
        };
      }),
    }));
  };

  const updateTaskItem = (subjectId: string, groupId: string, itemId: string, updates: Partial<TaskItem>) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => {
        if (s.id !== subjectId) return s;
        return {
          ...s,
          taskGroups: s.taskGroups.map((g) => {
            if (g.id !== groupId) return g;
            return {
              ...g,
              taskItems: g.taskItems.map((i) =>
                i.id === itemId ? { ...i, ...updates } : i
              ),
            };
          }),
        };
      }),
    }));
  };

  const toggleTaskItem = (subjectId: string, groupId: string, itemId: string) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => {
        if (s.id !== subjectId) return s;
        return {
          ...s,
          taskGroups: s.taskGroups.map((g) => {
            if (g.id !== groupId) return g;
            return {
              ...g,
              taskItems: g.taskItems.map((i) =>
                i.id === itemId 
                  ? { ...i, status: (i.status === 'completed' ? 'pending' : 'completed') as TaskStatus } 
                  : i
              ),
            };
          }),
        };
      }),
    }));
  };

  const deleteTaskItem = (subjectId: string, groupId: string, itemId: string) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => {
        if (s.id !== subjectId) return s;
        return {
          ...s,
          taskGroups: s.taskGroups.map((g) => {
            if (g.id !== groupId) return g;
            return {
              ...g,
              taskItems: g.taskItems.filter((i) => i.id !== itemId),
            };
          }),
        };
      }),
    }));
  };

  const importAIBreakdown = (subjectId: string, breakdownGroups: { name: string; taskItems: { description: string }[] }[]) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => {
        if (s.id !== subjectId) return s;
        const newGroups: TaskGroup[] = breakdownGroups.map(bg => ({
            id: crypto.randomUUID(),
            name: bg.name,
            type: 'Assignment',
            lastTaskNumber: bg.taskItems.length,
            taskItems: bg.taskItems.map((ti, idx) => ({
                id: crypto.randomUUID(),
                taskNumber: idx + 1,
                title: ti.description,
                status: 'pending',
                createdAt: new Date().toISOString()
            }))
        }));
        return { ...s, taskGroups: [...s.taskGroups, ...newGroups] };
      }),
    }));
  };

  return {
    data,
    isLoaded,
    addSubject,
    deleteSubject,
    addTaskGroup,
    deleteTaskGroup,
    addTaskItem,
    updateTaskItem,
    toggleTaskItem,
    deleteTaskItem,
    importAIBreakdown
  };
}
