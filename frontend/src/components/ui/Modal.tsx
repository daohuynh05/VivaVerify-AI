"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { X } from "lucide-react";
import { WARM_EASE } from "@/components/motion";
import { cn } from "@/lib/cn";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = "max-w-[580px]",
}: ModalProps) {
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: WARM_EASE }}
                className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px]"
              />
            </DialogPrimitive.Overlay>

            <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
              <DialogPrimitive.Content asChild forceMount>
                <m.div
                  initial={{ opacity: 0, scale: 0.97, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: 6 }}
                  transition={{ duration: 0.2, ease: WARM_EASE }}
                  className={cn(
                    "pointer-events-auto relative max-h-[90dvh] w-full overflow-y-auto rounded-[24px] border border-line bg-paper p-5 shadow-modal focus:outline-none sm:p-7",
                    maxWidthClass
                  )}
                >
                  <DialogPrimitive.Title className="pr-11 text-xl font-bold tracking-tight text-ink">
                    {title}
                  </DialogPrimitive.Title>
                  {description && (
                    <DialogPrimitive.Description className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {description}
                    </DialogPrimitive.Description>
                  )}
                  <DialogPrimitive.Close
                    aria-label="Đóng hộp thoại"
                    className="absolute top-4 right-4 grid h-10 w-10 place-items-center rounded-full text-ink-muted transition-colors hover:bg-canvas hover:text-ink cursor-pointer"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </DialogPrimitive.Close>
                  <div className="mt-5">{children}</div>
                </m.div>
              </DialogPrimitive.Content>
            </div>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
