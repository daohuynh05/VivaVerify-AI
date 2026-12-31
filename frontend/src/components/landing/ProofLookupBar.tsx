"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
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
      setError("Vui lòng nhập mã Chứng thư (ví dụ VV-2027-A1B2C3).");
      return;
    }
    setError("");
    setNavigating(true);
    router.push(`/proof/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="mt-9 max-w-xl">
      <label
        htmlFor="hero-proof-code"
        className="block text-xs font-medium text-ink-muted"
      >
        Tra cứu Chứng thư công khai theo mã định danh
      </label>
      <form
        onSubmit={handleSubmit}
        className="mt-2 flex flex-col gap-2 rounded-xl border border-slate-300/90 bg-surface p-1.5 shadow-card transition-shadow focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15 sm:flex-row sm:items-center"
        aria-label="Tra cứu Chứng thư công khai"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="hero-proof-code"
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (error) setError("");
            }}
            placeholder="Nhập mã Chứng thư (vd: VV-2027-A1B2C3)"
            className="min-h-[44px] w-full rounded-lg bg-transparent pl-9 pr-3 font-mono text-sm text-ink-primary placeholder:font-sans placeholder:text-ink-muted focus:outline-none"
          />
        </div>
        <Button type="submit" loading={navigating} className="min-h-[44px] shrink-0">
          Tra cứu
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
