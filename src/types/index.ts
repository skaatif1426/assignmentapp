export type TaskStatus = 'pending' | 'completed';

export type TaskGroupType = 'Assignment' | 'Manual Book' | 'Journal' | 'Custom';

export interface TaskItem {
  id: string;
  taskNumber: number; // Auto-increment per group
  title: string;
  status: TaskStatus;
  deadline?: string; // ISO date string
  createdAt: string; // ISO date string
}

export interface TaskGroup {
  id: string;
  name: string;
  type: TaskGroupType;
  taskItems: TaskItem[];
}

export interface Subject {
  id: string;
  name: string;
  description?: string;
  taskGroups: TaskGroup[];
  color?: string;
}

export interface TrackerData {
  subjects: Subject[];
}
