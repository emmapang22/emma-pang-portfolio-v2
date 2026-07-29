export function apiError(message: string, status = 500, details?: unknown) {
  const formattedDetails = formatDetails(details);

  return Response.json(
    {
      error: message,
      ...(formattedDetails !== undefined ? { details: formattedDetails } : {}),
    },
    { status },
  );
}

function formatDetails(details: unknown) {
  if (details instanceof Error) {
    if (
      "issues" in details &&
      Array.isArray((details as { issues?: unknown }).issues)
    ) {
      return (
        details as {
          issues: Array<{
            path: Array<string | number>;
            message: string;
            code: string;
          }>;
        }
      ).issues.map((issue) => ({
        path: issue.path,
        message: issue.message,
        code: issue.code,
      }));
    }

    return details.message;
  }

  if (details === undefined) {
    return undefined;
  }

  if (typeof details === "string") {
    return details;
  }

  return String(details);
}
