import Link from "next/link";
import { isInReadingList } from "@/lib/reading-list-store";
import { getSession } from "@/lib/session";
import ReadingListForm from "./ReadingListForm";

export default async function ReadingListControl({
  articleId,
}: {
  articleId: number;
}) {
  const session = await getSession();

  if (!session) {
    return (
      <p>
        <Link href="/login">Войдите</Link>, чтобы отложить статью
      </p>
    );
  }

  const inList = await isInReadingList(session.user.id, articleId);

  if (inList) {
    return (
      <>
        <p>Статья в вашем списке</p>
        <Link href="/me/reading-list">Перейти к списку →</Link>
      </>
    );
  }

  return <ReadingListForm articleId={articleId} />;
}
