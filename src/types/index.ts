export interface TaskItem {
  id: string;
  description: string;
  completed: boolean;
}

export interface TaskGroup {
  id: string;
  name: string;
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