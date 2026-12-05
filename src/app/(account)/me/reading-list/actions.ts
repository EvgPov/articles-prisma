"use server";

import { revalidatePath } from "next/cache";
import { getArticleById } from "@/lib/articles";
import { validateReadingForm } from "@/lib/reading-list-form";
import {
  addToReadingList,
  isInReadingList,
  removeFromReadingList,
  toggleRead,
} from "@/lib/reading-list-store";
import { requireSession } from "@/lib/session";
import { type FormState, initialReadingFormState } from "./types";

export async function removeFromReadingListAction(articleId: number) {
  const session = await requireSession();

  await removeFromReadingList(session.user.id, articleId);

  revalidatePath("/me/reading-list");
}

export async function toggleReadAction(articleId: number) {
  const session = await requireSession();

  await toggleRead(session.user.id, articleId);

  revalidatePath("/me/reading-list");
}

export async function addToReadingListAction(
  articleId: number,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();

  const validation = validateReadingForm(formData);

  if (!validation.ok) {
    return {
      status: "error",
      message: "",
      errors: validation.errors,
      values: validation.values,
    };
  }

  const article = await getArticleById(String(articleId));

  if (article === null) {
    return {
      status: "error",
      message: "Статья не найдена",
      errors: {},
      values: {
        note: validation.note ?? "",
        priority: validation.priority,
      },
    };
  }

  const inReadingList = await isInReadingList(session.user.id, articleId);
  if (inReadingList) {
    return {
      status: "error",
      message: "Статья уже в вашем списке",
      errors: {},
      values: {
        note: validation.note ?? "",
        priority: validation.priority,
      },
    };
  }

  await new Promise((resolve) => setTimeout(resolve, 800));

  await addToReadingList(
    session.user.id,
    articleId,
    validation.note,
    validation.priority,
  );

  revalidatePath("/me/reading-list");

  return {
    status: "success",
    message: "Статья добавлена в список",
    errors: {},
    values: initialReadingFormState.values,
  };
}
