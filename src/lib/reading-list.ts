import type {
  ArticleRef,
  ReadingEntry,
  ReadingListStorage,
  ReadingListSummary,
} from "@/types/reading-list";

type ArticlesApi = {
  fetchArticles(): Promise<ArticleRef[]>;
};

export function createEntry(article: ArticleRef): ReadingEntry {
  if (article.title.trim() === "")
    throw new Error("Статья должна иметь заголовок");
  if (article.id <= 0 || !Number.isInteger(article.id))
    throw new Error("id статьи должен быть целым положительным числом");
  return {
    articleId: article.id,
    title: article.title,
    read: false,
  };
}

export function toggleRead(entry: ReadingEntry): ReadingEntry {
  return { ...entry, read: !entry.read };
}

export function addEntry(
  list: ReadingEntry[],
  article: ArticleRef,
): ReadingEntry[] {
  const isDuplicate = list.some((entry) => entry.articleId === article.id);

  if (isDuplicate) return list;
  return [...list, createEntry(article)];
}

export function removeEntry(
  list: ReadingEntry[],
  articleId: number,
): ReadingEntry[] {
  return list.filter((entry) => entry.articleId !== articleId);
}

export function findEntry(
  list: ReadingEntry[],
  articleId: number,
): ReadingEntry | undefined {
  return list.find((entry) => entry.articleId === articleId);
}

export function countUnread(list: ReadingEntry[]): number {
  return list.filter((entry) => !entry.read).length;
}

export function summarizeList(list: ReadingEntry[]): ReadingListSummary {
  const unread = countUnread(list);
  return {
    total: list.length,
    unread,
    read: list.length - unread,
    titles: list.map((entry) => entry.title),
  };
}

export async function loadReadingList(
  api: ArticlesApi,
): Promise<ReadingEntry[]> {
  const articles = await api.fetchArticles();

  return articles.map((article) => createEntry(article));
}

export function scheduleAutosave(
  storage: ReadingListStorage,
  list: ReadingEntry[],
  delay = 1000,
): ReturnType<typeof setTimeout> {
  return setTimeout(() => storage.save(list), delay);
}
