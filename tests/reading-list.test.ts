import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  addEntry,
  countUnread,
  createEntry,
  findEntry,
  loadReadingList,
  removeEntry,
  scheduleAutosave,
  summarizeList,
  toggleRead,
} from "@/lib/reading-list";

const list = [
  { articleId: 6, title: "Ромео и Джульетта", read: false },
  { articleId: 10, title: "Война и мир", read: true },
  { articleId: 13, title: "Братья Карамазовы", read: false },
  { articleId: 25, title: "Преступление и наказание", read: true },
  { articleId: 50, title: "Тарас Бульба", read: true },
];

describe("createEntry", () => {
  const article = {
    id: 5,
    title: "Ромео и Джульетта",
  };

  it("creates an unread entry from an article", () => {
    expect(createEntry(article)).toEqual({
      articleId: 5,
      title: "Ромео и Джульетта",
      read: false,
    });
  });

  it.each([
    { id: 1, title: "" },
    { id: 1, title: "    " },
  ])("rejects empty title %j", (input) => {
    expect(() => createEntry(input)).toThrow("Статья должна иметь заголовок");
  });

  it.each([
    { id: 0, title: "Война и мир" },
    { id: -1, title: "Братья Карамазовы" },
    { id: 1.5, title: "Преступление и наказание" },
    { id: NaN, title: "Тарас Бульба" },
  ])("rejects invalid id $id", (input) => {
    expect(() => createEntry(input)).toThrow(
      "id статьи должен быть целым положительным числом",
    );
  });
});

describe("toggleRead", () => {
  const entry = {
    articleId: 5,
    title: "Ромео и Джульетта",
    read: false,
  };

  it("marks an unread entry as read", () => {
    const result = toggleRead(entry);

    expect(result).toEqual({ ...entry, read: true });
  });

  it("marks a read entry as unread", () => {
    const readEntry = { ...entry, read: true };

    const result = toggleRead(readEntry);
    expect(result).toEqual({ ...readEntry, read: false });
  });

  it("does not change the original entry", () => {
    const before = structuredClone(entry);

    const result = toggleRead(entry);

    expect(result).not.toBe(entry);
    expect(entry).toEqual(before);
  });
});

describe("addEntry", () => {
  const newArticle = {
    id: 2,
    title: "Капитанская дочка",
  };
  const duplicateArticle = {
    id: 25,
    title: "Гамлет",
  };

  it("adds a new entry at the end of the list", () => {
    const result = addEntry(list, newArticle);

    expect(result).toEqual([
      ...list,
      { articleId: 2, title: "Капитанская дочка", read: false },
    ]);
  });

  it("does not add an article that is already in the list", () => {
    const result = addEntry(list, duplicateArticle);

    expect(result).toEqual(list);
  });

  it("does not change the original list", () => {
    const before = structuredClone(list);

    const result = addEntry(list, newArticle);

    expect(result).not.toBe(list);
    expect(list).toEqual(before);
  });
});

describe("removeEntry", () => {
  it("removes an entry from the list", () => {
    const result = removeEntry(list, 13);

    expect(result).toEqual([
      { articleId: 6, title: "Ромео и Джульетта", read: false },
      { articleId: 10, title: "Война и мир", read: true },
      { articleId: 25, title: "Преступление и наказание", read: true },
      { articleId: 50, title: "Тарас Бульба", read: true },
    ]);
  });

  it("keeps the list as is when articleId is not in it", () => {
    const result = removeEntry(list, 35);

    expect(result).toEqual(list);
  });

  it("does not change the original list", () => {
    const before = structuredClone(list);

    const result = removeEntry(list, 6);

    expect(result).not.toBe(list);
    expect(list).toEqual(before);
  });
});

describe("findEntry", () => {
  it("finds an entry in the list", () => {
    const result = findEntry(list, 10);

    expect(result).toEqual({ articleId: 10, title: "Война и мир", read: true });
  });

  it("returns undefined when articleId is not in the list", () => {
    const result = findEntry(list, 35);

    expect(result).toBeUndefined();
  });
});

describe("countUnread", () => {
  it("returns count of unread entries in the list", () => {
    const result = countUnread(list);

    expect(result).toBe(2);
  });

  it("returns zero when the list is empty", () => {
    const result = countUnread([]);

    expect(result).toBe(0);
  });
});

describe("summarizeList", () => {
  it("summarizes the list", () => {
    const result = summarizeList(list);

    expect(result).toEqual({
      total: 5,
      unread: 2,
      read: 3,
      titles: [
        "Ромео и Джульетта",
        "Война и мир",
        "Братья Карамазовы",
        "Преступление и наказание",
        "Тарас Бульба",
      ],
    });
  });

  it("returns an empty summary for an empty list", () => {
    const result = summarizeList([]);

    expect(result).toEqual({
      total: 0,
      unread: 0,
      read: 0,
      titles: [],
    });
  });

  it("matches the snapshot of the summary", () => {
    const result = summarizeList(list);

    expect(result).toMatchSnapshot();
  });
});

describe("loadReadingList", () => {
  const articles = [
    { id: 1, title: "Анна Каренина" },
    { id: 2, title: "Филипок" },
  ];

  it("converts articles from the API into unread entries", async () => {
    const api = { fetchArticles: vi.fn().mockResolvedValue(articles) };
    const result = await loadReadingList(api);

    expect(result).toEqual([
      { articleId: 1, title: "Анна Каренина", read: false },
      { articleId: 2, title: "Филипок", read: false },
    ]);
  });

  it("calls fetchArticles exactly once", async () => {
    const api = { fetchArticles: vi.fn().mockResolvedValue(articles) };
    await loadReadingList(api);

    expect(api.fetchArticles).toHaveBeenCalledTimes(1);
  });

  it("passes a network error through", async () => {
    const api = {
      fetchArticles: vi.fn().mockRejectedValue(new Error("Ошибка сети")),
    };

    await expect(loadReadingList(api)).rejects.toThrow("Ошибка сети");
  });

  it("rejects an invalid article from the API", async () => {
    const api = {
      fetchArticles: vi.fn().mockResolvedValue([{ id: 1, title: "" }]),
    };

    await expect(loadReadingList(api)).rejects.toThrow(
      "Статья должна иметь заголовок",
    );
  });
});

describe("scheduleAutosave", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("does not save before the delay", () => {
    const storage = { save: vi.fn() };
    scheduleAutosave(storage, list);
    vi.advanceTimersByTime(999);

    expect(storage.save).not.toHaveBeenCalled();
  });

  it("saves the list after the delay", () => {
    const storage = { save: vi.fn() };
    scheduleAutosave(storage, list);
    vi.advanceTimersByTime(1000);

    expect(storage.save).toHaveBeenCalledTimes(1);
    expect(storage.save).toHaveBeenCalledWith(list);
  });

  it("does not save before a custom delay", () => {
    const storage = { save: vi.fn() };
    scheduleAutosave(storage, list, 500);
    vi.advanceTimersByTime(499);

    expect(storage.save).not.toHaveBeenCalled();
  });

  it("saves the list after a custom delay", () => {
    const storage = { save: vi.fn() };
    scheduleAutosave(storage, list, 500);
    vi.advanceTimersByTime(500);

    expect(storage.save).toHaveBeenCalledTimes(1);
    expect(storage.save).toHaveBeenCalledWith(list);
  });

  it("returns a timer id that cancels the save", () => {
    const storage = { save: vi.fn() };
    const id = scheduleAutosave(storage, list);
    clearTimeout(id);

    vi.advanceTimersByTime(1000);

    expect(storage.save).not.toHaveBeenCalled();
  });
});
