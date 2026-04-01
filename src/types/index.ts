export type TaskStatus = 'pending' | 'completed';

export type TaskGroupType = 'Assignment' | 'Manual Book' | 'Journal' | 'Custom';

export interface TaskItem {
  id: string;
  taskNumber: number; // Persistent auto-increment per group
  title: string;
  status: TaskStatus;
  deadline?: string; // ISO date string
  createdAt: string; // ISO date string
  // Optional fields for specialized tracking
  currentPage?: number;
  totalPages?: number;
}

export interface TaskGroup {
  id: string;
  name: string;
  type: TaskGroupType;
  taskItems: TaskItem[];
  lastTaskNumber: number; // Keeps track of the highest number assigned to this group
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
