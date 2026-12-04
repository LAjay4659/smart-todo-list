import {
  CheckCircle2,
  Clock,
  FolderKanban,
  GraduationCap,
  Briefcase,
  User,
  Layers,
  RotateCcw,
  X,
  CheckSquare,
} from 'lucide-react';
import type { TaskCategory, TaskFilter } from '../types/task';

interface SidebarProps {
  activeFilter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  activeCategory: TaskCategory | 'All';
  onCategoryChange: (category: TaskCategory | 'All') => void;
  counts: {
    all: number;
    pending: number;
    completed: number;
    byCategory: Record<TaskCategory, number>;
  };
  onRestoreSamples: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const CATEGORIES: Array<{ label: TaskCategory; icon: typeof GraduationCap }> = [
  { label: 'Academic', icon: GraduationCap },
  { label: 'Projects', icon: FolderKanban },
  { label: 'Career', icon: Briefcase },
  { label: 'Personal', icon: User },
];

export function Sidebar({
  activeFilter,
  onFilterChange,
  activeCategory,
  onCategoryChange,
  counts,
  onRestoreSamples,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const handleSelectFilter = (filter: TaskFilter) => {
    onFilterChange(filter);
    onCloseMobile();
  };

  const handleSelectCategory = (category: TaskCategory | 'All') => {
    onCategoryChange(category);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-[#E8E2F5] px-5 py-6">
      <div>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#6D28D9] text-white">
              <CheckSquare className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-[#171326] whitespace-nowrap truncate">
              Smart To-Do List
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg text-[#5B5470] hover:bg-violet-50 hover:text-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Task views" className="space-y-1">
          <p className="px-3 pb-2 text-xs font-semibold text-[#6F6885]">
            Task Views
          </p>
          <button
            type="button"
            onClick={() => handleSelectFilter('all')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
              activeFilter === 'all'
                ? 'bg-[#F3EEFF] text-[#5B21B6]'
                : 'text-[#4B4460] hover:bg-[#F8F6FC] hover:text-[#171326]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>All Tasks</span>
            </span>
            <span className="font-mono text-xs tabular-nums font-medium">
              {counts.all}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectFilter('pending')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
              activeFilter === 'pending'
                ? 'bg-[#F3EEFF] text-[#5B21B6]'
                : 'text-[#4B4460] hover:bg-[#F8F6FC] hover:text-[#171326]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Pending</span>
            </span>
            <span className="font-mono text-xs tabular-nums font-medium">
              {counts.pending}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectFilter('completed')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
              activeFilter === 'completed'
                ? 'bg-[#F3EEFF] text-[#5B21B6]'
                : 'text-[#4B4460] hover:bg-[#F8F6FC] hover:text-[#171326]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Completed</span>
            </span>
            <span className="font-mono text-xs tabular-nums font-medium">
              {counts.completed}
            </span>
          </button>
        </nav>

        <div className="mt-8 pt-6 border-t border-[#EFEBF7]">
          <p className="px-3 pb-2 text-xs font-semibold text-[#6F6885]">
            Categories
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => handleSelectCategory('All')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
                activeCategory === 'All'
                  ? 'bg-[#F3EEFF] text-[#5B21B6]'
                  : 'text-[#4B4460] hover:bg-[#F8F6FC] hover:text-[#171326]'
              }`}
            >
              <span>All Categories</span>
              <span className="font-mono text-xs tabular-nums">
                {counts.all}
              </span>
            </button>

            {CATEGORIES.map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => handleSelectCategory(label)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
                  activeCategory === label
                    ? 'bg-[#F3EEFF] text-[#5B21B6]'
                    : 'text-[#4B4460] hover:bg-[#F8F6FC] hover:text-[#171326]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </span>
                <span className="font-mono text-xs tabular-nums">
                  {counts.byCategory[label]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-[#EFEBF7] space-y-4">
        <button
          type="button"
          onClick={() => {
            onRestoreSamples();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-[#E2DAF2] bg-[#FAF8FE] text-xs font-medium text-[#5B21B6] hover:bg-[#F3EEFF] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Restore Sample Tasks</span>
        </button>

        <div className="px-2">
          <p className="text-sm font-semibold text-[#171326]">Ajay Kumar</p>
          <p className="text-xs text-[#6F6885] mt-0.5">
            College Portfolio Project
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {isOpenMobile && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Task navigation"
        >
          <div
            className="fixed inset-0 bg-[#171326]/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-[280px] max-w-[85vw] h-full">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
