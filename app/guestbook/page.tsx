"use client";

import { useEffect, useMemo, useState } from "react";

type GuestbookEntry = {
  id: string;
  userName: string;
  message: string;
  createdAt: number;
};

export default function GuestbookPage() {
  const [userName, setUserName] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const isFormValid = useMemo(() => userName.trim().length > 0 && message.trim().length > 0, [userName, message]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const res = await fetch("/api/guestbook", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load entries");
        const json: { entries: { id: string; userName: string; message: string; createdAt: string }[] } = await res.json();
        if (!isMounted) return;
        setEntries(
          (json.entries ?? []).map((e) => ({
            id: e.id,
            userName: e.userName,
            message: e.message,
            createdAt: new Date(e.createdAt).getTime(),
          })),
        );
      } catch {
        // noop basic error handling for demo
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  async function handleAddEntry() {
    if (!isFormValid || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userName: userName.trim(), message: message.trim() }),
      });
      if (!res.ok) throw new Error("Failed to create");
      const json: { entry: { id: string; userName: string; message: string; createdAt: string } } = await res.json();
      const created = json.entry;
      console.log(created);
      setEntries((prev) => [
        {
          id: created.id,
          userName: created.userName,
          message: created.message,
          createdAt: new Date(created.createdAt).getTime(),
        },
        ...prev,
      ]);
      setMessage("");
    } catch {
      // noop basic error handling for demo
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-100">
      <div className="mx-auto max-w-2xl px-4 py-10">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold">방명록</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">간단히 한마디 남겨주세요.</p>
        </header>

        <section aria-labelledby="guestbook-form" className="mb-10 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 id="guestbook-form" className="sr-only">방명록 작성</h2>
          <div className="grid gap-3">
            <div className="grid gap-1.5">
              <label htmlFor="name" className="text-sm font-medium">이름</label>
              <input
                id="name"
                placeholder="이름을 입력하세요"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none ring-0 transition placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-zinc-600 dark:focus:ring-zinc-800"
              />
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="message" className="text-sm font-medium">메시지</label>
              <textarea
                id="message"
                placeholder="메시지를 입력하세요"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className="w-full resize-y rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none ring-0 transition placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-zinc-600 dark:focus:ring-zinc-800"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleAddEntry}
                disabled={!isFormValid || isSubmitting}
                className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                {isSubmitting ? "등록 중..." : "등록"}
              </button>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">이름과 메시지를 모두 입력하세요.</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="guestbook-list" className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="guestbook-list" className="text-sm font-semibold">작성된 글</h2>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">{entries.length}개</span>
          </div>
          {isLoading ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">불러오는 중...</p>
          ) : entries.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">아직 작성된 글이 없습니다.</p>
          ) : (
            <ul className="space-y-3">
              {entries.map((entry) => (
                <li key={entry.id} className="rounded-md border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-sm font-medium">{entry.userName}</span>
                    <time className="text-xs text-zinc-500" dateTime={new Date(entry.createdAt).toISOString()}>
                      {new Date(entry.createdAt).toLocaleString()}
                    </time>
                  </div>
                  <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">
                    {entry.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

