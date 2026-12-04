import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Task, TaskCategory, TaskFormData, TaskPriority } from '../types/task';

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  onClose: () => void;
  onSave: (data: TaskFormData, completed?: boolean) => void;
}

const CATEGORIES: TaskCategory[] = ['Academic', 'Projects', 'Career', 'Personal'];
const PRIORITIES: Array<{ value: TaskPriority; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export function TaskFormModal({
  isOpen,
  editingTask,
  onClose,
  onSave,
}: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Academic');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate);
      setCompleted(editingTask.completed);
    } else {
      setTitle('');
      setDescription('');
      setCategory('Academic');
      setPriority('medium');
      setDueDate('');
      setCompleted(false);
    }
    setError('');
  }, [isOpen, editingTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a task title.');
      return;
    }

    onSave(
      {
        title: trimmedTitle,
        description: description.trim(),
        category,
        priority,
        dueDate,
      },
      editingTask ? completed : undefined
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-heading"
    >
      <div
        className="fixed inset-0 bg-[#171326]/45 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-lg rounded-xl bg-white border border-[#E8E2F5] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEBF7]">
          <h2
            id="task-modal-heading"
            className="font-display text-lg font-bold text-[#171326]"
          >
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5B5470] hover:bg-[#F3EEFF] hover:text-[#6D28D9] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label
              htmlFor="modal-task-title"
              className="block text-sm font-medium text-[#171326] mb-1.5"
            >
              Task Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="modal-task-title"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Complete JavaScript CRUD assignment"
              className="w-full rounded-lg border border-[#DCD4EE] bg-white px-3.5 py-2.5 text-sm text-[#171326] placeholder:text-[#9B94AE] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20"
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                {error}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="modal-task-desc"
              className="block text-sm font-medium text-[#171326] mb-1.5"
            >
              Description <span className="text-[#6F6885] font-normal">(optional)</span>
            </label>
            <textarea
              id="modal-task-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add helpful context, steps, or notes..."
              className="w-full rounded-lg border border-[#DCD4EE] bg-white px-3.5 py-2.5 text-sm text-[#171326] placeholder:text-[#9B94AE] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="modal-task-category"
                className="block text-sm font-medium text-[#171326] mb-1.5"
              >
                Category
              </label>
              <select
                id="modal-task-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full rounded-lg border border-[#DCD4EE] bg-white px-3 py-2.5 text-sm text-[#171326] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="modal-task-priority"
                className="block text-sm font-medium text-[#171326] mb-1.5"
              >
                Priority
              </label>
              <select
                id="modal-task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-lg border border-[#DCD4EE] bg-white px-3 py-2.5 text-sm text-[#171326] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20"
              >
                {PRIORITIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="modal-task-due"
                className="block text-sm font-medium text-[#171326] mb-1.5"
              >
                Due Date
              </label>
              <input
                id="modal-task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-[#DCD4EE] bg-white px-3 py-2.5 text-sm text-[#171326] font-mono focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20"
              />
            </div>
          </div>

          {editingTask && (
            <div className="pt-1">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={completed}
                  onChange={(e) => setCompleted(e.target.checked)}
                  className="h-4 w-4 rounded border-[#C8BCE4] text-[#6D28D9] focus:ring-[#6D28D9]"
                />
                <span className="text-sm font-medium text-[#171326]">
                  Mark this task as completed
                </span>
              </label>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EFEBF7]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#DCD4EE] bg-white text-sm font-medium text-[#4B4460] hover:bg-[#FAF8FE] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#6D28D9] text-sm font-semibold text-white hover:bg-[#5B21B6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
