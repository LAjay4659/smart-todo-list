import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  CheckSquare,
  Menu,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskRow } from './components/TaskRow';
import { TaskStats } from './components/TaskStats';
import { createSampleTasks } from './data/sampleTasks';
import type {
  Task,
  TaskCategory,
  TaskFilter,
  TaskFormData,
  TaskPriority,
  TaskSort,
} from './types/task';
import { loadTasksFromStorage, saveTasksToStorage } from './utils/storage';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

const createTaskId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

interface UndoState {
  message: string;
  previousTasks: Task[];
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<TaskSort>('newest');

  // Quick-add state
  const [quickTitle, setQuickTitle] = useState('');
  const [quickCategory, setQuickCategory] = useState<TaskCategory>('Academic');
  const [quickPriority, setQuickPriority] = useState<TaskPriority>('medium');
  const [quickError, setQuickError] = useState('');

  // Modal & mobile menu state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Undo notification state
  const [undoState, setUndoState] = useState<UndoState | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  // Persist every task change to Local Storage
  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const showUndoToast = (message: string, previousTasks: Task[]) => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoState({ message, previousTasks });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoState(null);
      undoTimerRef.current = null;
    }, 6000);
  };

  const handleUndo = () => {
    if (!undoState) return;
    setTasks(undoState.previousTasks);
    setUndoState(null);
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  };

  const counts = useMemo(() => {
    const byCategory: Record<TaskCategory, number> = {
      Academic: 0,
      Projects: 0,
      Career: 0,
      Personal: 0,
    };
    let completed = 0;

    for (const task of tasks) {
      if (task.completed) completed += 1;
      if (task.category in byCategory) {
        byCategory[task.category] += 1;
      }
    }

    return {
      all: tasks.length,
      pending: tasks.length - completed,
      completed,
      byCategory,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    const matching = tasks.filter((task) => {
      if (filter === 'pending' && task.completed) return false;
      if (filter === 'completed' && !task.completed) return false;
      if (categoryFilter !== 'All' && task.category !== categoryFilter) return false;
      if (normalizedSearch) {
        const haystack = `${task.title} ${task.description} ${task.category}`.toLowerCase();
        if (!haystack.includes(normalizedSearch)) return false;
      }
      return true;
    });

    return [...matching].sort((a, b) => {
      if (sortBy === 'priority') {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (diff !== 0) return diff;
      }
      if (sortBy === 'dueDate') {
        if (a.dueDate && b.dueDate) {
          const cmp = a.dueDate.localeCompare(b.dueDate);
          if (cmp !== 0) return cmp;
        } else if (a.dueDate) {
          return -1;
        } else if (b.dueDate) {
          return 1;
        }
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, filter, categoryFilter, searchQuery, sortBy]);

  const handleQuickAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed) {
      setQuickError('Please enter a task title before adding.');
      return;
    }

    const now = new Date().toISOString();
    const newTask: Task = {
      id: createTaskId(),
      title: trimmed,
      description: '',
      category: quickCategory,
      priority: quickPriority,
      dueDate: '',
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    setTasks((prev) => [newTask, ...prev]);
    setQuickTitle('');
    setQuickError('');
  };

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveModalTask = (data: TaskFormData, completed?: boolean) => {
    const now = new Date().toISOString();
    if (editingTask) {
      setTasks((prev) =>
        prev.map((item) =>
          item.id === editingTask.id
            ? {
                ...item,
                ...data,
                completed: completed ?? item.completed,
                updatedAt: now,
              }
            : item
        )
      );
    } else {
      const newTask: Task = {
        id: createTaskId(),
        ...data,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      setTasks((prev) => [newTask, ...prev]);
    }
  };

  const handleToggleTask = (id: string) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, completed: !item.completed, updatedAt: now }
          : item
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    const target = tasks.find((item) => item.id === id);
    if (!target) return;
    const previous = tasks;
    setTasks((prev) => prev.filter((item) => item.id !== id));
    showUndoToast(`Deleted "${target.title}"`, previous);
  };

  const handleClearCompleted = () => {
    if (counts.completed === 0) return;
    const previous = tasks;
    setTasks((prev) => prev.filter((item) => !item.completed));
    showUndoToast(
      `Cleared ${counts.completed} completed ${counts.completed === 1 ? 'task' : 'tasks'}`,
      previous
    );
  };

  const handleRestoreSamples = () => {
    const previous = tasks;
    setTasks(createSampleTasks());
    setFilter('all');
    setCategoryFilter('All');
    setSearchQuery('');
    showUndoToast('Sample portfolio tasks restored', previous);
  };

  const handleResetFilters = () => {
    setFilter('all');
    setCategoryFilter('All');
    setSearchQuery('');
  };

  const filterTitle =
    filter === 'all'
      ? 'All Tasks'
      : filter === 'pending'
      ? 'Pending Tasks'
      : 'Completed Tasks';

  return (
    <div className="min-h-screen flex bg-[#FAF9FC] text-[#171326]">
      <Sidebar
        activeFilter={filter}
        onFilterChange={setFilter}
        activeCategory={categoryFilter}
        onCategoryChange={setCategoryFilter}
        counts={counts}
        onRestoreSamples={handleRestoreSamples}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E8E2F5]">
          <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden flex h-10 w-10 -ml-2 items-center justify-center rounded-lg text-[#4B4460] hover:bg-[#F3EEFF] hover:text-[#6D28D9] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2 min-w-0">
                <span className="lg:hidden flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#6D28D9] text-white">
                  <CheckSquare className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-sm text-[#6F6885] hidden sm:inline whitespace-nowrap">
                  Workspace
                </span>
                <span className="text-sm text-[#B8AED0] hidden sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="font-display text-sm sm:text-base font-semibold text-[#171326] truncate">
                  {filterTitle}
                  {categoryFilter !== 'All' ? ` · ${categoryFilter}` : ''}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D28D9] text-xs sm:text-sm font-semibold text-white hover:bg-[#5B21B6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>New Task</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171326]">
                Smart To-Do List
              </h1>
              <p className="mt-1 text-sm text-[#5B5470]">
                Organize coursework, portfolio milestones, and daily tasks with instant browser persistence.
              </p>
            </div>
            <p className="text-xs text-[#6F6885] whitespace-nowrap">
              Ajay Kumar <span aria-hidden="true">·</span> Portfolio Project
            </p>
          </div>

          <TaskStats
            total={counts.all}
            pending={counts.pending}
            completed={counts.completed}
          />

          <section
            aria-label="Quick add task"
            className="bg-white border border-[#E8E2F5] rounded-xl p-4 sm:p-5"
          >
            <form onSubmit={handleQuickAdd} className="space-y-3">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 min-w-0">
                  <label htmlFor="quick-add-input" className="sr-only">
                    Add a new task
                  </label>
                  <input
                    id="quick-add-input"
                    type="text"
                    value={quickTitle}
                    onChange={(e) => {
                      setQuickTitle(e.target.value);
                      if (quickError) setQuickError('');
                    }}
                    placeholder="Add a new task (e.g., Revise React hooks notes)..."
                    className="w-full h-11 rounded-lg border border-[#DCD4EE] bg-[#FAF9FC] px-3.5 text-sm text-[#171326] placeholder:text-[#8A839E] focus:bg-white focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 transition-colors"
                  />
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                  <label htmlFor="quick-category" className="sr-only">
                    Task category
                  </label>
                  <select
                    id="quick-category"
                    value={quickCategory}
                    onChange={(e) => setQuickCategory(e.target.value as TaskCategory)}
                    className="h-11 rounded-lg border border-[#DCD4EE] bg-white px-3 text-sm text-[#352F47] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20"
                  >
                    <option value="Academic">Academic</option>
                    <option value="Projects">Projects</option>
                    <option value="Career">Career</option>
                    <option value="Personal">Personal</option>
                  </select>

                  <label htmlFor="quick-priority" className="sr-only">
                    Task priority
                  </label>
                  <select
                    id="quick-priority"
                    value={quickPriority}
                    onChange={(e) => setQuickPriority(e.target.value as TaskPriority)}
                    className="h-11 rounded-lg border border-[#DCD4EE] bg-white px-3 text-sm text-[#352F47] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>

                  <button
                    type="submit"
                    className="h-11 px-5 rounded-lg bg-[#6D28D9] text-sm font-semibold text-white hover:bg-[#5B21B6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] flex-1 sm:flex-initial"
                  >
                    Add Task
                  </button>
                </div>
              </div>

              {quickError && (
                <p className="text-xs font-medium text-rose-600" role="alert">
                  {quickError}
                </p>
              )}
            </form>
          </section>

          <section
            aria-label="Task list"
            className="bg-white border border-[#E8E2F5] rounded-xl overflow-hidden"
          >
            <div className="px-5 sm:px-6 py-4 border-b border-[#EFEBF7] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Filter tasks by status"
                className="inline-flex items-center gap-1 p-1 bg-[#F3EEFF] rounded-lg self-start"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'all'}
                  onClick={() => setFilter('all')}
                  className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
                    filter === 'all'
                      ? 'bg-white text-[#5B21B6] shadow-xs'
                      : 'text-[#5B5470] hover:text-[#171326]'
                  }`}
                >
                  All ({counts.all})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'pending'}
                  onClick={() => setFilter('pending')}
                  className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
                    filter === 'pending'
                      ? 'bg-white text-[#5B21B6] shadow-xs'
                      : 'text-[#5B5470] hover:text-[#171326]'
                  }`}
                >
                  Pending ({counts.pending})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'completed'}
                  onClick={() => setFilter('completed')}
                  className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
                    filter === 'completed'
                      ? 'bg-white text-[#5B21B6] shadow-xs'
                      : 'text-[#5B5470] hover:text-[#171326]'
                  }`}
                >
                  Completed ({counts.completed})
                </button>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                <div className="relative flex-1 sm:w-56">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A839E]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tasks..."
                    aria-label="Search tasks"
                    className="w-full h-10 rounded-lg border border-[#DCD4EE] bg-[#FAF9FC] pl-9 pr-8 text-sm text-[#171326] placeholder:text-[#8A839E] focus:bg-white focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-[#6F6885] hover:text-[#171326]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="relative flex items-center">
                  <SlidersHorizontal
                    className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#6F6885]"
                    aria-hidden="true"
                  />
                  <label htmlFor="sort-tasks" className="sr-only">
                    Sort tasks
                  </label>
                  <select
                    id="sort-tasks"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as TaskSort)}
                    className="h-10 rounded-lg border border-[#DCD4EE] bg-white pl-8 pr-3 text-xs sm:text-sm text-[#352F47] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20"
                  >
                    <option value="newest">Sort: Newest</option>
                    <option value="dueDate">Sort: Due Date</option>
                    <option value="priority">Sort: Priority</option>
                  </select>
                </div>

                {counts.completed > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCompleted}
                    className="h-10 px-3 rounded-lg border border-[#E2DAF2] bg-white text-xs font-medium text-[#5B5470] hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                  >
                    Clear Completed
                  </button>
                )}
              </div>
            </div>

            {filteredTasks.length > 0 ? (
              <ul className="divide-y divide-[#EFEBF7]">
                {filteredTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onToggle={handleToggleTask}
                    onEdit={handleOpenEditModal}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </ul>
            ) : (
              <div className="px-6 py-14 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F3EEFF] text-[#6D28D9]">
                  <CheckSquare className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-display text-base font-semibold text-[#171326]">
                  {tasks.length === 0
                    ? 'No tasks yet'
                    : 'No matching tasks found'}
                </h2>
                <p className="mt-1.5 text-sm text-[#5B5470] max-w-md mx-auto">
                  {tasks.length === 0
                    ? 'Add your first task using the form above, or restore the sample portfolio tasks to explore the dashboard.'
                    : 'No tasks match your current filter or search query. Try switching views or resetting filters.'}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  {tasks.length === 0 ? (
                    <>
                      <button
                        type="button"
                        onClick={handleOpenCreateModal}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D28D9] text-sm font-semibold text-white hover:bg-[#5B21B6] transition-colors whitespace-nowrap"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Add First Task</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleRestoreSamples}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DCD4EE] bg-white text-sm font-medium text-[#4B4460] hover:bg-[#FAF8FE] transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>Restore Sample Tasks</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DCD4EE] bg-white text-sm font-medium text-[#5B21B6] hover:bg-[#F3EEFF] transition-colors whitespace-nowrap"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        </main>

        <footer className="border-t border-[#E8E2F5] bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6F6885]">
            <span>Smart To-Do List · Built by Ajay Kumar</span>
            <span>Tasks automatically saved in Browser Local Storage</span>
          </div>
        </footer>
      </div>

      <TaskFormModal
        isOpen={isModalOpen}
        editingTask={editingTask}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveModalTask}
      />

      {undoState && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-4 rounded-xl bg-[#171326] text-white px-4 py-3 shadow-lg border border-[#2F274A]"
        >
          <span className="text-sm">{undoState.message}</span>
          <button
            type="button"
            onClick={handleUndo}
            className="text-xs font-semibold text-[#C4B5FD] hover:text-white underline underline-offset-2 whitespace-nowrap"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={() => setUndoState(null)}
            aria-label="Dismiss notification"
            className="text-[#9B94AE] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
