import { ApiError } from "@/lib/http/apiError";

interface ApiErrorAlertProps {
  error: unknown;
  title?: string;
  onClose?: () => void;
}

interface ValidationError {
  field: string;
  message: string;
}

function getErrorDetails(error: unknown): {
  message: string;
  errors: ValidationError[];
} {
  if (error instanceof ApiError) {
    return {
      message: error.message,
      errors: error.errors ?? [],
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      errors: [],
    };
  }

  return {
    message: "An unexpected error occurred.",
    errors: [],
  };
}

export function ApiErrorAlert({
  error,
  title = "Something went wrong",
  onClose,
}: ApiErrorAlertProps) {
  if (!error) return null;

  const details = getErrorDetails(error);

  return (
    <div
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-red-800">{title}</h3>

          <p className="mt-1 text-sm text-red-700">{details.message}</p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss error"
            className="text-lg text-red-500 hover:text-red-700"
          >
            ×
          </button>
        )}
      </div>

      {details.errors.length > 0 && (
        <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-red-700">
          {details.errors.map((item, index) => (
            <li key={`${item.field}-${index}`}>
              {item.field}: {item.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
