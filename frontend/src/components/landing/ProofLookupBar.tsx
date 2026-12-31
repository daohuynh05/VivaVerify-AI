"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";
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
    <div className="mt-8 max-w-xl">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 sm:flex-row sm:items-center"
        aria-label="Tra cứu Chứng thư công khai"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (error) setError("");
            }}
            placeholder="Nhập mã Chứng thư công khai (vd: VV-2027-...)"
            aria-label="Mã Chứng thư công khai"
            className="min-h-[46px] w-full rounded-lg border border-slate-300 bg-surface pl-10 pr-3 font-mono text-sm text-ink-primary placeholder:font-sans placeholder:text-ink-muted focus:border-brand focus:outline-none"
          />
        </div>
        <Button type="submit" loading={navigating} className="min-h-[46px] shrink-0">
          Tra cứu Chứng thư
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
