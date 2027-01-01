"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { Button } from "@/components/ui";

export function ProofLookupBar() {
  const router = useRouter();
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState("");
  const [navigating, setNavigating] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      setError("Vui lòng nhập mã Chứng thư (ví dụ VV-2026-PTIT-8841).");
      return;
    }
    setError("");
    setNavigating(true);
    router.push(`/proof/${encodeURIComponent(cleaned)}`);
  };

  return (
    <section
      id="tra-cuu"
      aria-labelledby="lookup-title"
      className="min-w-0 scroll-mt-5 rounded-[24px] border border-line bg-paper p-4 sm:px-5"
    >
      <h2
        id="lookup-title"
        className="flex items-center gap-2 text-sm font-bold text-ink"
      >
        <Search className="h-4 w-4 text-moss" aria-hidden="true" />
        Tra cứu chứng thư công khai
      </h2>
      <form
        onSubmit={handleSubmit}
        className="mt-2.5 flex flex-wrap gap-2"
        aria-label="Tra cứu Chứng thư công khai"
      >
        <input
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            if (error) setError("");
          }}
          aria-label="Mã chứng thư công khai"
          placeholder="VV-2026-PTIT-8841"
          autoComplete="off"
          spellCheck={false}
          className="min-h-[44px] min-w-0 flex-[1_1_12rem] rounded-xl border border-line bg-white px-3.5 py-2 font-mono text-sm text-ink placeholder:text-ink-muted focus:border-moss focus:outline-none"
        />
        <Button
          type="submit"
          loading={navigating}
          className="flex-1 sm:flex-none"
        >
          Tra cứu
          {!navigating && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </Button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-xs font-semibold text-rosewash-ink">
          {error}
        </p>
      )}
      <Link
        href="/proof/VV-2026-PTIT-8841"
        className="mt-1 inline-flex min-h-[40px] items-center gap-1.5 rounded-md text-sm font-semibold text-moss hover:underline"
      >
        Xem chứng thư mẫu
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </section>
  );
}
