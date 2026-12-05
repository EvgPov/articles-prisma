import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Collapsible from "@/components/Collapsible";
import { priorityLabels } from "@/lib/reading-list-labels";
import { getReadingList } from "@/lib/reading-list-store";
import { requireSession } from "@/lib/session";
import { removeFromReadingListAction, toggleReadAction } from "./actions";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Прочитать позже",
  description: "Статьи, отложенные для чтения позже",
};

function Note({ note }: { note: string | null }) {
  if (!note) return null;

  if (note.length <= 200) {
    return <p>{note}</p>;
  }
  return <Collapsible preview={`${note.slice(0, 200)}...`}>{note}</Collapsible>;
}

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
    <ul className={styles.list}>
      {entries.map((entry) => (
        <li key={entry.id} className={styles.item}>
          <Link href={`/articles/${entry.article.id}`}>
            {entry.article.title}
          </Link>
          <p className="muted">
            Приоритет: {priorityLabels[entry.priority]} · добавлено{" "}
            {entry.createdAt.toLocaleDateString("ru-RU")} ·{" "}
            {entry.read ? "прочитано" : "не прочитано"}
          </p>
          <Note note={entry.note} />

          <div className={styles.actions}>
            <form
              action={removeFromReadingListAction.bind(null, entry.article.id)}
            >
              <button
                type="submit"
                className={`${styles.action} ${styles.danger}`}
              >
                Убрать
              </button>
            </form>

            <form action={toggleReadAction.bind(null, entry.article.id)}>
              <button type="submit" className={styles.action}>
                {entry.read
                  ? "Вернуть в непрочитанные"
                  : "Отметить прочитанной"}
              </button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}
