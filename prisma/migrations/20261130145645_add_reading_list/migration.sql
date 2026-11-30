-- CreateEnum
CREATE TYPE "Priority" AS ENUM ('high', 'normal', 'low');

-- CreateTable
CREATE TABLE "reading_list_entries" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "article_id" INTEGER NOT NULL,
    "note" TEXT,
    "priority" "Priority" NOT NULL DEFAULT 'normal',
    "read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reading_list_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "reading_list_entries_user_id_article_id_key" ON "reading_list_entries"("user_id", "article_id");

-- AddForeignKey
ALTER TABLE "reading_list_entries" ADD CONSTRAINT "reading_list_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_list_entries" ADD CONSTRAINT "reading_list_entries_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
