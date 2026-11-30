function json(value) {
  return JSON.stringify(value, null, 2);
}

export function textResult(summary, data, isError = false) {
  return {
    content: [{ type: "text", text: `${summary}\n\n${json(data)}` }],
    ...(isError ? { isError: true } : {}),
  };
}

export function entitySummary(action, entity, fallbackId) {
  const name = entity?.name ?? entity?.title ?? entity?.kind ?? "entity";
  const id = entity?.id ?? fallbackId ?? "unknown";
  const state = entity?.status ? `; status: ${entity.status}` : "";
  return `${action}: ${name} (ID: ${id}${state})`;
}

export function formatWorkspace(workspace) {
  const projects = workspace?.projects ?? [];
  const repositories = workspace?.repositories ?? [];
  const todos = workspace?.todos ?? [];
  const steps = workspace?.steps ?? [];
  return textResult(
    `Workspace loaded: ${projects.length} projects, ${repositories.length} repositories, ${todos.length} todos, ${steps.length} steps.`,
    workspace,
  );
}

export function formatContext(context) {
  const slices = context?.sections?.file_slices ?? [];
  const repositories = context?.sections?.repository_states ?? "";
  const warnings = [];
  if (/No Git repositories currently connected/i.test(repositories)) warnings.push("No repository is connected to this project.");
  if (/working trees are clean; no uncommitted diffs/i.test(context?.sections?.git_diffs ?? "")) warnings.push("No uncommitted diff exists in the connected repositories.");
  const warningText = warnings.length ? `\n\nWarning: ${warnings.join(" ")}` : "";
  return {
    content: [{ type: "text", text: `Compiled context for “${context.task_title}” (${context.estimated_tokens} estimated tokens; ${Number(context.estimated_savings_pct ?? 0).toFixed(1)}% estimated savings).${warningText}\n\nProject: ${context.project_name}\nTask ID: ${context.todo_id}\nToken budget: ${context.token_budget}\nFile slices: ${slices.length}\n\n${context.prompt_package}` }],
  };
}

export function formatVerification(result) {
  const output = [result.stdout && `stdout:\n${result.stdout}`, result.stderr && `stderr:\n${result.stderr}`].filter(Boolean).join("\n\n");
  const text = `${result.success ? "Verification passed" : "Verification failed"} (status: ${result.status}; exit code: ${result.exit_code ?? "N/A"}; duration: ${result.duration_ms}ms)${result.success ? " The task was marked done by Velai." : " The task was not marked done."}\n\n${output || "No command output."}`;
  return { content: [{ type: "text", text }], isError: !result.success };
}

export function formatExecution(run) {
  return textResult(
    `Execution run recorded: ${run.id} for task ${run.task_id}; status: ${run.status}; session: ${run.session_id}; commit: ${run.commit_hash ?? "none"}; timestamp: ${run.created_at}.`,
    run,
  );
}
