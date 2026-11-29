import type { Article } from "@/types/article";

export type ArticleRef = Pick<Article, "id" | "title">;

export type ReadingEntry = {
  articleId: number;
  title: string;
  read: boolean;
};

export type ReadingListSummary = {
  total: number;
  unread: number;
  read: number;
  titles: string[];
};

export type ReadingListStorage = {
  save(list: ReadingEntry[]): void;
};
