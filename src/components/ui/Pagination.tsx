"use client";

import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}

const limitOptions = [
  { label: "10 per page", value: "10" },
  { label: "20 per page", value: "20" },
  { label: "50 per page", value: "50" },
  { label: "100 per page", value: "100" },
];

export function Pagination({
  page,
  limit,
  total,
  totalPages,
  hasNextPage,
  hasPrevPage,
  onPageChange,
  onLimitChange,
}: PaginationProps) {
  const calculatedTotalPages = Math.max(
    1,
    totalPages ?? Math.ceil(total / limit)
  );

  const canGoPrevious = hasPrevPage ?? page > 1;

  const canGoNext = hasNextPage ?? page < calculatedTotalPages;

  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  if (total === 0) return null;

  return (
    <div className="flex flex-col gap-4 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-sm text-slate-500">
        Showing{" "}
        <span className="font-medium text-slate-700">
          {start}–{end}
        </span>{" "}
        of <span className="font-medium text-slate-700">{total}</span> results
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {onLimitChange && (
          <div className="w-36">
            <Select
              aria-label="Items per page"
              options={limitOptions}
              value={String(limit)}
              onChange={(event) => onLimitChange(Number(event.target.value))}
            />
          </div>
        )}

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!canGoPrevious}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </Button>

          <span className="min-w-20 text-center text-sm text-slate-600">
            {page} / {calculatedTotalPages}
          </span>

          <Button
            variant="outline"
            size="sm"
            disabled={!canGoNext}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
