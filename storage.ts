import { createSampleTasks } from '../data/sampleTasks';
import type { Task } from '../types/task';

const STORAGE_KEY = 'smart_todo_list_ajay_kumar_v1';

const isValidTask = (item: unknown): item is Task => {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Partial<Task>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.completed === 'boolean'
  );
};

export const loadTasksFromStorage = (): Task[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const initial = createSampleTasks();
      saveTasksToStorage(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const fallback = createSampleTasks();
      saveTasksToStorage(fallback);
      return fallback;
    }
    return parsed.filter(isValidTask).map((task) => ({
      id: task.id,
      title: task.title,
      description: typeof task.description === 'string' ? task.description : '',
      category: task.category || 'Personal',
      priority: task.priority || 'medium',
      dueDate: typeof task.dueDate === 'string' ? task.dueDate : '',
      completed: Boolean(task.completed),
      createdAt: typeof task.createdAt === 'string' ? task.createdAt : new Date().toISOString(),
      updatedAt: typeof task.updatedAt === 'string' ? task.updatedAt : new Date().toISOString(),
    }));
  } catch {
    return createSampleTasks();
  }
};

export const saveTasksToStorage = (tasks: Task[]): void => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private-mode errors silently
  }
};
