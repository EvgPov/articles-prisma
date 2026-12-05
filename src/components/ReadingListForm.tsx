"use client";

import Link from "next/link";
import { useActionState } from "react";
import { addToReadingListAction } from "@/app/(account)/me/reading-list/actions";
import { initialReadingFormState } from "@/app/(account)/me/reading-list/types";
import { priorityLabels } from "@/lib/reading-list-labels";
import styles from "./AuthForm.module.css";

export default function ReadingListForm({ articleId }: { articleId: number }) {
  const [state, formAction, isPending] = useActionState(
    addToReadingListAction.bind(null, articleId),
    initialReadingFormState,
  );
  return (
    <form action={formAction} className={styles.form}>
      <label htmlFor="note">
        Заметка (необязательно)
        <textarea name="note" defaultValue={state.values.note} id="note" />
      </label>
      {state.errors.note && <p className={styles.error}>{state.errors.note}</p>}
      <label htmlFor="priority">
        Приоритет
        <select
          name="priority"
          defaultValue={state.values.priority}
          id="priority"
        >
          {Object.entries(priorityLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {state.errors.priority && (
        <p className={styles.error}>{state.errors.priority}</p>
      )}
      {state.status === "error" && state.message && (
        <p role="alert" className={styles.error}>
          {state.message}
        </p>
      )}
      <button type="submit" className="button" disabled={isPending}>
        {isPending ? "Сохраняем..." : "Отложить"}
      </button>
      {state.status === "success" && (
        <>
          <p className="seccess">{state.message}</p>
          <Link href="/me/reading-list">Перейти к списку →</Link>
        </>
      )}
    </form>
  );
}
