"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Loader2, LogOut, X } from "lucide-react";

type LogoutConfirmDialogProps = {
  open: boolean;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function LogoutConfirmDialog({
  open,
  loading,
  onClose,
  onConfirm,
}: LogoutConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !loading) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, loading, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => {
            if (!loading) onClose();
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-cobalt-deep/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
          aria-describedby="logout-dialog-description"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border-2 border-brand-cobalt bg-brand-snow p-6 text-brand-ink shadow-[0_24px_64px_rgba(0,18,62,0.6)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/12 text-rose-600">
                <LogOut className="h-5 w-5" />
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={onClose}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-brand-ink-muted transition hover:bg-brand-snow-soft hover:text-brand-ink disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2
              id="logout-dialog-title"
              className="mt-4 font-heading text-2xl font-bold tracking-wide text-brand-ink"
            >
              Sign out of Admin Panel?
            </h2>
            <p
              id="logout-dialog-description"
              className="mt-1.5 text-sm leading-relaxed text-brand-ink-muted"
            >
              Any unsaved match or squad changes will be lost.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-brand-snow-border bg-white px-4 text-sm font-semibold text-brand-ink transition hover:border-brand-cobalt hover:bg-brand-snow-soft disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing out...
                  </>
                ) : (
                  <>
                    <LogOut className="h-4 w-4" />
                    Log Out
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
