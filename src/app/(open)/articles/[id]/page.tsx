import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ArticleAuthor from "@/components/ArticleAuthor";
import ArticleComments from "@/components/ArticleComments";
import BackButton from "@/components/BackButton";
import ReadingListControl from "@/components/ReadingListControl";
import { articleExcerpt } from "@/lib/article-mappers";
import { getArticleById } from "@/lib/articles";

export async function generateMetadata({
  params,
}: PageProps<"/articles/[id]">): Promise<Metadata> {
  const { id } = await params;
  const article = await getArticleById(id);

  if (!article) return { title: "Статья не найдена" };

  return {
    title: article.title,
    description: articleExcerpt(article),
  };
}

export default async function ArticlePage({
  params,
}: PageProps<"/articles/[id]">) {
  const { id } = await params;
  const article = await getArticleById(id);

  if (!article) notFound();

  return (
    <article>
      <BackButton />
      <h1>{article.title}</h1>

      <Suspense fallback={<p className="muted">Загружаем автора...</p>}>
        <ArticleAuthor authorId={article.authorId} />
      </Suspense>

      <p>{article.body}</p>

      <Suspense fallback={<p className="muted">Проверяем список...</p>}>
        <ReadingListControl articleId={article.id} />
      </Suspense>

      <Suspense fallback={<p className="muted">Загружаем комментарии...</p>}>
        <ArticleComments postId={article.id} />
      </Suspense>

      <p className="muted">
        Теги:{" "}
        {article.tags.map((tag, index) => (
          <span key={tag}>
            {index > 0 && ", "}
            <Link href={`/tags/${tag}`}>{tag}</Link>
          </span>
        ))}{" "}
        · Просмотры: {article.views}
      </p>
    </article>
  );
}
