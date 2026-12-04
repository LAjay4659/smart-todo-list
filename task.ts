export type TaskFilter = 'all' | 'pending' | 'completed';

export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskCategory = 'Academic' | 'Projects' | 'Career' | 'Personal';

export type TaskSort = 'newest' | 'dueDate' | 'priority';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD or empty string
  completed: boolean;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface TaskFormData {
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string;
}
