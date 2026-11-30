"use server";

import { revalidatePath } from "next/cache";
import { removeFromReadingList, toggleRead } from "@/lib/reading-list-store";
import { requireSession } from "@/lib/session";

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
