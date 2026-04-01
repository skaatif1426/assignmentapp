"use client";

import { useState, useEffect } from "react";
import { Subject, TaskGroup, TaskItem, TrackerData } from "@/types";

const STORAGE_KEY = "trackademy_data";

export function useTracker() {
  const [data, setData] = useState<TrackerData>({ subjects: [] });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved));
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
      color: "hsl(214, 74%, 46%)",
    };
    setData((prev) => ({ ...prev, subjects: [...prev.subjects, newSubject] }));
  };

  const updateSubject = (id: string, updates: Partial<Subject>) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  };

  const deleteSubject = (id: string) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
    }));
  };

  const addTaskGroup = (subjectId: string, name: string, initialItems: string[] = []) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => {
        if (s.id !== subjectId) return s;
        const newGroup: TaskGroup = {
          id: crypto.randomUUID(),
          name,
          taskItems: initialItems.map(desc => ({
            id: crypto.randomUUID(),
            description: desc,
            completed: false
          })),
        };
        return { ...s, taskGroups: [...s.taskGroups, newGroup] };
      }),
    }));
  };

  const updateTaskGroup = (subjectId: string, groupId: string, name: string) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => {
        if (s.id !== subjectId) return s;
        return {
          ...s,
          taskGroups: s.taskGroups.map((g) => (g.id === groupId ? { ...g, name } : g)),
        };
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

  const addTaskItem = (subjectId: string, groupId: string, description: string) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => {
        if (s.id !== subjectId) return s;
        return {
          ...s,
          taskGroups: s.taskGroups.map((g) => {
            if (g.id !== groupId) return g;
            const newItem: TaskItem = {
              id: crypto.randomUUID(),
              description,
              completed: false,
            };
            return { ...g, taskItems: [...g.taskItems, newItem] };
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
                i.id === itemId ? { ...i, completed: !i.completed } : i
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
            taskItems: bg.taskItems.map(ti => ({
                id: crypto.randomUUID(),
                description: ti.description,
                completed: false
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
    updateSubject,
    deleteSubject,
    addTaskGroup,
    updateTaskGroup,
    deleteTaskGroup,
    addTaskItem,
    toggleTaskItem,
    deleteTaskItem,
    importAIBreakdown
  };
}