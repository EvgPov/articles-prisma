import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { Priority } from "@/generated/prisma/enums";
import { getReadingList } from "@/lib/reading-list-store";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Прочитать позже",
  description: "Статьи, отложенные для чтения позже",
};

const priorityLabels: Record<Priority, string> = {
  high: "высокий",
  normal: "обычный",
  low: "низкий",
};

export default function ReadingListPage() {
  return (
    <>
      <h1>Прочитать позже</h1>
      <Suspense fallback={<p className="muted">Загружаем…</p>}>
        <ReadingListSection />
      </Suspense>
    </>
  );
}

async function ReadingListSection() {
  const session = await requireSession();
  const entries = await getReadingList(session.user.id);

  if (entries.length === 0) {
    return (
      <>
        <p>Список пока пуст.</p>
        <p className="muted">
          Здесь будут статьи, которые вы отложили, чтобы вернуться к ним позже.
        </p>
        <Link href="/articles">Перейти к статьям →</Link>
      </>
    );
  }

  return (
    <ul>
      {entries.map((entry) => (
        <li key={entry.id}>
          <Link href={`/articles/${entry.article.id}`}>
            {entry.article.title}
          </Link>
          <p className="muted">
            Приоритет: {priorityLabels[entry.priority]} · добавлено{" "}
            {entry.createdAt.toLocaleDateString("ru-RU")} ·{" "}
            {entry.read ? "прочитано" : "не прочитано"}
          </p>
          {entry.note && <p>{entry.note}</p>}
        </li>
      ))}
    </ul>
  );
}
