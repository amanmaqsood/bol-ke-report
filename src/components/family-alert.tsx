"use client";
import { useEffect, useState } from "react";
import { HeartHandshake, MessageCircle, Pencil } from "lucide-react";
import { useApp } from "./app-provider";
import { cn } from "./ui";

// One tap to tell a trusted family member, on WhatsApp. The number is kept
// only on this device. Without a number, WhatsApp lets you pick the contact.

const KEY = "bkr.family";

export function FamilyAlert({ message, title, className }: { message: { en: string; hi: string }; title?: { en: string; hi: string }; className?: string }) {
  const { lang } = useApp();
  const hi = lang === "hi";
  const [num, setNum] = useState("");
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    setNum(localStorage.getItem(KEY) ?? "");
  }, []);

  const digits = num.replace(/\D/g, "");
  const wa = digits.length >= 10 ? `91${digits.slice(-10)}` : "";
  const href = `https://wa.me/${wa}?text=${encodeURIComponent(message[lang])}`;

  return (
    <div className={cn("rounded-[var(--radius-card)] bg-[#ecfdf3] p-5 ring-1 ring-[#bbf0cf]", className)}>
      <p className="flex items-center gap-2 font-bold">
        <HeartHandshake className="size-5 text-held" /> {title ? title[lang] : hi ? "परिवार को बताइए" : "Tell your family"}
      </p>
      <p className="mt-1 text-sm text-muted">
        {hi ? "धोखेबाज़ अकेला करके डराते हैं। किसी अपने को अभी बताइए।" : "Scammers work by keeping you alone. Tell someone you trust right now."}
      </p>
      <p className="mt-3 rounded-xl bg-white px-3 py-2 text-sm">{message[lang]}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#25d366] px-5 font-semibold text-white hover:brightness-95">
          <MessageCircle className="size-4" /> {hi ? "व्हाट्सएप पर भेजें" : "Alert on WhatsApp"}
        </a>
        {editing ? (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              localStorage.setItem(KEY, num);
              setEditing(false);
            }}
          >
            <input
              value={num}
              onChange={(e) => setNum(e.target.value)}
              inputMode="tel"
              placeholder={hi ? "परिवार का नंबर" : "Family member's number"}
              aria-label={hi ? "परिवार का नंबर" : "Family member's number"}
              className="min-h-11 w-48 rounded-full bg-white px-4 font-mono text-sm ring-1 ring-line"
            />
            <button className="min-h-11 rounded-full bg-ink px-4 text-sm font-semibold text-white">{hi ? "सेव" : "Save"}</button>
          </form>
        ) : (
          <button onClick={() => setEditing(true)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-held hover:bg-white">
            <Pencil className="size-3.5" /> {wa ? `+${wa.slice(0, 2)} ${wa.slice(2, 7)} ${wa.slice(7)}` : hi ? "भरोसेमंद नंबर जोड़ें" : "Add a trusted number"}
          </button>
        )}
      </div>
    </div>
  );
}
