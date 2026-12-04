import { Check, Pencil, Trash2 } from 'lucide-react';
import type { Task } from '../types/task';

interface TaskRowProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const formatDisplayDate = (dateStr: string): string => {
  if (!dateStr) return 'No due date';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const date = new Date(year, month, day);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const getPriorityLabel = (priority: Task['priority']): string => {
  if (priority === 'high') return 'High priority';
  if (priority === 'medium') return 'Medium priority';
  return 'Low priority';
};

export function TaskRow({ task, onToggle, onEdit, onDelete }: TaskRowProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const isOverdue = !task.completed && Boolean(task.dueDate) && task.dueDate < todayIso;
  const isDueToday = !task.completed && Boolean(task.dueDate) && task.dueDate === todayIso;

  return (
    <li className="group flex flex-col sm:flex-row sm:items-start justify-between gap-4 px-5 sm:px-6 py-4 hover:bg-[#FAF8FE] transition-colors">
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          aria-pressed={task.completed}
          className="mt-0.5 flex h-10 w-10 sm:h-9 sm:w-9 -ml-2 shrink-0 items-center justify-center rounded-lg hover:bg-[#F3EEFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] transition-colors"
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
              task.completed
                ? 'bg-[#6D28D9] border-[#6D28D9] text-white'
                : 'bg-white border-[#C8BCE4] group-hover:border-[#6D28D9]'
            }`}
          >
            {task.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
          </span>
        </button>

        <div className="min-w-0 flex-1 pt-1">
          <div className="flex items-center gap-2">
            <h3
              className={`text-[15px] font-semibold leading-snug break-words ${
                task.completed
                  ? 'line-through text-[#8A839E]'
                  : 'text-[#171326]'
              }`}
            >
              {task.title}
            </h3>
          </div>

          {task.description && (
            <p
              className={`mt-1 text-sm leading-relaxed break-words ${
                task.completed ? 'text-[#9B94AE]' : 'text-[#5B5470]'
              }`}
            >
              {task.description}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6F6885]">
            <span className="font-medium text-[#5B21B6]">{task.category}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-mono tabular-nums ${
                isOverdue
                  ? 'text-[#DC2626] font-medium'
                  : isDueToday
                  ? 'text-[#D97706] font-medium'
                  : ''
              }`}
            >
              {isOverdue
                ? `Overdue (${formatDisplayDate(task.dueDate)})`
                : isDueToday
                ? `Due today (${formatDisplayDate(task.dueDate)})`
                : task.dueDate
                ? `Due ${formatDisplayDate(task.dueDate)}`
                : 'No due date'}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={
                task.priority === 'high' && !task.completed
                  ? 'text-[#B45309] font-medium'
                  : ''
              }
            >
              {getPriorityLabel(task.priority)}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={
                task.completed
                  ? 'text-[#15803D] font-medium'
                  : 'text-[#6D28D9] font-medium'
              }
            >
              {task.completed ? 'Completed' : 'Pending'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium text-[#4B4460] hover:bg-[#F3EEFF] hover:text-[#5B21B6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Edit</span>
        </button>

        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete "${task.title}"`}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium text-[#6F6885] hover:bg-rose-50 hover:text-rose-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Delete</span>
        </button>
      </div>
    </li>
  );
}
