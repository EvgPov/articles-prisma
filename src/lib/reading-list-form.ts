import type { FormState } from "@/app/(account)/me/reading-list/types";
import type { Priority } from "@/generated/prisma/enums";
import { priorityLabels } from "@/lib/reading-list-labels";

function isPriority(value: string): value is Priority {
  return Object.keys(priorityLabels).includes(value);
}

function readText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

type ReadingFormResult =
  | { ok: true; note: string | null; priority: Priority }
  | {
      ok: false;
      errors: FormState["errors"];
      values: FormState["values"];
    };

export function validateReadingForm(formData: FormData): ReadingFormResult {
  const note = readText(formData, "note");
  const priority = readText(formData, "priority");
  const errors: FormState["errors"] = {};

  if (note !== "" && (note.length < 10 || note.length > 500)) {
    errors.note = "Заметка от 10 до 500 символов";
  }

  if (!isPriority(priority)) {
    errors.priority = "Выберите приоритет из списка";
  }

  if (Object.keys(errors).length > 0 || !isPriority(priority)) {
    return { ok: false, errors, values: { note, priority } };
  }

  return { ok: true, note: note === "" ? null : note, priority };
}
