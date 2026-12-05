import "server-only";

import type { Priority } from "@/generated/prisma/enums";
import { demoDelay } from "./demoDelay";
import { getPrisma } from "./prisma";

export async function getReadingList(userId: string) {
  await demoDelay(2000);

  return await getPrisma().readingListEntry.findMany({
    where: { userId },
    include: { article: { select: { id: true, title: true } } },
    orderBy: [{ read: "asc" }, { createdAt: "desc" }],
  });
}

export async function addToReadingList(
  userId: string,
  articleId: number,
  note: string | null,
  priority: Priority,
) {
  await getPrisma().readingListEntry.create({
    data: { userId, articleId, note, priority },
  });
}

export async function removeFromReadingList(userId: string, articleId: number) {
  await getPrisma().readingListEntry.deleteMany({
    where: { userId, articleId },
  });
}

export async function toggleRead(userId: string, articleId: number) {
  const entry = await getPrisma().readingListEntry.findUnique({
    where: { userId_articleId: { userId, articleId } },
  });

  if (!entry) return;

  await getPrisma().readingListEntry.update({
    where: { id: entry.id },
    data: { read: !entry.read },
  });
}

export async function isInReadingList(
  userId: string,
  articleId: number,
): Promise<boolean> {
  const entry = await getPrisma().readingListEntry.findUnique({
    where: { userId_articleId: { userId, articleId } },
  });

  return entry !== null;
}
