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
            
            // Calculate auto-increment taskNumber
            const nextTaskNumber = g.taskItems.length + 1;
            
            const newItem: TaskItem = {
              id: crypto.randomUUID(),
              taskNumber: nextTaskNumber,
              title,
              status: 'pending',
              deadline,
              createdAt: new Date().toISOString(),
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
            
            // Filter out the item and re-calculate task numbers to maintain order if desired
            // For now, we just filter to keep it simple and performance-focused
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
    toggleTaskItem,
    deleteTaskItem,
    importAIBreakdown
  };
}
