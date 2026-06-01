"use client";

import { useEffect, useMemo, useState } from "react";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [busy, setBusy] = useState<string | null>(null);

  const load = () => {
    fetch("/api/contact")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setMessages(d.messages ?? []))
      .catch(() => setMessages([]));
  };

  useEffect(load, []);

  const unreadCount = useMemo(
    () => (messages ?? []).filter((m) => !m.read).length,
    [messages]
  );

  const shown = useMemo(() => {
    const list = messages ?? [];
    return tab === "unread" ? list.filter((m) => !m.read) : list;
  }, [messages, tab]);

  const toggleRead = async (m: Message) => {
    setBusy(m.id);
    const res = await fetch(`/api/contact/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: !m.read }),
    });
    setBusy(null);
    if (res.ok) load();
  };

  const remove = async (m: Message) => {
    if (!confirm(`Delete message from ${m.name}?`)) return;
    setBusy(m.id);
    const res = await fetch(`/api/contact/${m.id}`, { method: "DELETE" });
    setBusy(null);
    if (res.ok) load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {messages?.length ?? 0} message{messages?.length === 1 ? "" : "s"}
          {unreadCount > 0 && (
            <span className="ml-2">
              <Badge tone="red">{unreadCount} unread</Badge>
            </span>
          )}
        </p>
        <div className="flex gap-2">
          {(["all", "unread"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                tab === t
                  ? "bg-forest text-white"
                  : "border border-line bg-white text-ink hover:border-forest"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {messages === null ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-line bg-white py-16 text-sm text-muted">
          <Spinner /> Loading messages...
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white py-16 text-center text-sm text-muted">
          {tab === "unread" ? "No unread messages." : "No messages yet."}
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map((m) => (
            <div
              key={m.id}
              className={cn(
                "rounded-2xl border bg-white p-5 transition-colors",
                m.read ? "border-line" : "border-forest/40 bg-forest/[0.03]"
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {!m.read && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-forest" />
                    )}
                    <p className="font-semibold text-ink">{m.name}</p>
                  </div>
                  <a
                    href={`mailto:${m.email}`}
                    className="text-sm text-forest hover:underline"
                  >
                    {m.email}
                  </a>
                </div>
                <div className="flex items-center gap-1">
                  <span className="mr-1 text-xs text-muted">
                    {new Date(m.createdAt).toLocaleString("en-PK")}
                  </span>
                  <button
                    type="button"
                    title={m.read ? "Mark unread" : "Mark read"}
                    disabled={busy === m.id}
                    onClick={() => toggleRead(m)}
                    className="rounded-lg p-2 text-muted hover:bg-forest/10 hover:text-forest disabled:opacity-40"
                  >
                    {m.read ? (
                      <Mail className="h-4 w-4" />
                    ) : (
                      <MailOpen className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    title="Delete"
                    disabled={busy === m.id}
                    onClick={() => remove(m)}
                    className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink/80">
                {m.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
