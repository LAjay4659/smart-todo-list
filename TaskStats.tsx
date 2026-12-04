interface TaskStatsProps {
  total: number;
  pending: number;
  completed: number;
}

export function TaskStats({ total, pending, completed }: TaskStatsProps) {
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <section
      aria-label="Task overview statistics"
      className="bg-white border border-[#E8E2F5] rounded-xl overflow-hidden"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EFEBF7]">
        <div className="px-6 py-5">
          <p className="text-xs font-medium text-[#6F6885]">Total Tasks</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <p className="font-display text-3xl font-bold tracking-tight text-[#171326] tabular-nums">
              {total}
            </p>
            <span className="text-xs text-[#6F6885]">Saved locally</span>
          </div>
        </div>

        <div className="px-6 py-5">
          <p className="text-xs font-medium text-[#6F6885]">Pending Tasks</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <p className="font-display text-3xl font-bold tracking-tight text-[#6D28D9] tabular-nums">
              {pending}
            </p>
            <span className="text-xs text-[#6F6885]">In progress</span>
          </div>
        </div>

        <div className="px-6 py-5">
          <p className="text-xs font-medium text-[#6F6885]">Completed Tasks</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <p className="font-display text-3xl font-bold tracking-tight text-[#15803D] tabular-nums">
              {completed}
            </p>
            <span className="text-xs text-[#6F6885] tabular-nums">
              {completionRate}% done
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-[#EFEBF7] bg-[#FAF8FE] px-6 py-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center justify-between text-xs text-[#5B5470] shrink-0 sm:w-52">
          <span className="font-medium">Overall Progress</span>
          <span className="font-mono tabular-nums font-medium text-[#171326]">
            {completed}/{total} ({completionRate}%)
          </span>
        </div>
        <div
          className="h-2 w-full rounded-full bg-[#E8E2F5] overflow-hidden"
          role="progressbar"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall task completion progress"
        >
          <div
            className="h-full rounded-full bg-[#6D28D9] transition-all duration-300"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>
    </section>
  );
}
