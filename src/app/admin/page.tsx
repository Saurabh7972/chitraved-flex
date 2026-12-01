"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowsClockwise,
  CheckCircle,
  LockKey,
  MagnifyingGlass,
  Trash,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { BrandMark } from "@/components/BrandMark";
import type { EnquiryRecord } from "@/lib/db";
import type { ReviewsPayload } from "@/lib/google-reviews";
import { buildWhatsAppDeepLink, normalizeIndianPhone } from "@/lib/whatsapp";

const STATUS_STYLES: Record<EnquiryRecord["status"], string> = {
  new: "bg-amber-50 text-amber-800 border-amber-200",
  contacted: "bg-sky-50 text-sky-800 border-sky-200",
  quoted: "bg-purple-50 text-purple-800 border-purple-200",
  completed: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

export default function AdminPage() {
  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(false);

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({
    all: 0,
    new: 0,
    contacted: 0,
    quoted: 0,
    completed: 0,
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [reviewsMeta, setReviewsMeta] = useState<ReviewsPayload | null>(null);
  const [storageMode, setStorageMode] = useState<string>("local_file");
  const [syncingReviews, setSyncingReviews] = useState(false);
  const [syncBanner, setSyncBanner] = useState("");

  const loadEnquiries = useCallback(
    async (code: string, status = statusFilter, query = searchQuery) => {
      setLoading(true);
      setAuthError("");
      try {
        const params = new URLSearchParams();
        if (status && status !== "all") params.set("status", status);
        if (query.trim()) params.set("q", query.trim());

        const res = await fetch(`/api/enquiries?${params.toString()}`, {
          headers: { "x-admin-passcode": code },
        });
        if (res.status === 401) {
          setAuthError("Invalid passcode. Please check ADMIN_PASSCODE in .env.local.");
          setPasscode("");
          setLoading(false);
          return false;
        }
        const data = await res.json();
        setEnquiries(data.enquiries || []);
        setCounts(data.counts || { all: 0, new: 0, contacted: 0, quoted: 0, completed: 0 });
        setLoading(false);
        return true;
      } catch {
        setAuthError("Failed to connect to backend.");
        setLoading(false);
        return false;
      }
    },
    [statusFilter, searchQuery]
  );

  const loadReviewsMeta = useCallback(async () => {
    try {
      const [revRes, healthRes] = await Promise.all([
        fetch("/api/reviews"),
        fetch("/api/health"),
      ]);
      if (revRes.ok) {
        const data = (await revRes.json()) as ReviewsPayload;
        setReviewsMeta(data);
      }
      if (healthRes.ok) {
        const health = (await healthRes.json()) as { storageMode?: string };
        if (health.storageMode) setStorageMode(health.storageMode);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const saved = window.sessionStorage.getItem("chitraved_admin_code");
      if (!saved) return;
      try {
        const res = await fetch("/api/enquiries", {
          headers: { "x-admin-passcode": saved },
        });
        if (!active || !res.ok) return;
        const data = await res.json();
        setPasscode(saved);
        setEnquiries(data.enquiries || []);
        setCounts(
          data.counts || { all: 0, new: 0, contacted: 0, quoted: 0, completed: 0 }
        );
        void loadReviewsMeta();
      } catch {
        // ignore network restore failure
      }
    }
    void restoreSession();
    return () => {
      active = false;
    };
  }, [loadReviewsMeta]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const ok = await loadEnquiries(passcodeInput);
    if (ok) {
      window.sessionStorage.setItem("chitraved_admin_code", passcodeInput);
      setPasscode(passcodeInput);
      void loadReviewsMeta();
    }
  }

  async function handleStatusChange(id: number, nextStatus: EnquiryRecord["status"]) {
    const res = await fetch(`/api/enquiries/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": passcode,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await loadEnquiries(passcode);
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/enquiries/${id}`, {
      method: "DELETE",
      headers: { "x-admin-passcode": passcode },
    });
    if (res.ok) {
      await loadEnquiries(passcode);
    }
  }

  async function handleSyncReviews() {
    setSyncingReviews(true);
    setSyncBanner("");
    try {
      const res = await fetch("/api/reviews/sync", {
        method: "POST",
        headers: { "x-admin-passcode": passcode },
      });
      const data = await res.json();
      setSyncBanner(data.note || "Reviews sync complete.");
      await loadReviewsMeta();
    } catch {
      setSyncBanner("Sync failed. Check network or Google Places API credentials.");
    } finally {
      setSyncingReviews(false);
    }
  }

  if (!passcode) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f3f6f4] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#dbe4df] bg-white p-7 shadow-xl">
          <div className="flex items-center gap-3">
            <BrandMark size={40} />
            <div>
              <h1 className="text-lg font-bold text-[#161d1b]">
                Chitraved Staff Console
              </h1>
              <p className="text-xs text-[#6c7a76]">
                Enquiries Desk &amp; Google Reviews Sync
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {authError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                {authError}
              </div>
            )}
            <div>
              <label
                htmlFor="admin-passcode"
                className="mb-1.5 block text-xs font-semibold text-[#161d1b]"
              >
                Staff Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter passcode (default: chitraved2026)"
                className="w-full rounded-xl border border-[#cbd5cf] px-3.5 py-2.5 text-sm focus:border-[#244a40] focus:outline-none focus:ring-2 focus:ring-[#244a40]/20"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d2624] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#244a40]"
            >
              <LockKey size={17} weight="bold" />
              {loading ? "Verifying..." : "Open Staff Console"}
            </button>
          </form>

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#244a40] hover:underline"
            >
              <ArrowLeft size={14} weight="bold" />
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f6f4] text-[#161d1b]">
      <header className="border-b border-[#dbe4df] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandMark size={36} />
            <div>
              <h1 className="text-base font-bold text-[#161d1b]">
                Chitraved Enquiries &amp; Sync Portal
              </h1>
              <p className="text-xs text-[#6c7a76]">
                Manage print quotes, reply on WhatsApp, and sync Google Reviews
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce4df] bg-white px-3.5 py-2 text-xs font-semibold text-[#161d1b] hover:bg-[#f3f6f4]"
            >
              <ArrowLeft size={14} weight="bold" />
              View Storefront
            </Link>
            <button
              type="button"
              onClick={() => {
                window.sessionStorage.removeItem("chitraved_admin_code");
                setPasscode("");
              }}
              className="rounded-xl border border-[#dce4df] px-3.5 py-2 text-xs font-semibold text-[#4c5955] hover:bg-[#f3f6f4]"
            >
              Lock
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Google Reviews Sync Card */}
        <section className="rounded-2xl border border-[#dbe4df] bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#161d1b]">
                  Google Reviews Sync Status
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#eef7f3] px-2.5 py-0.5 text-[11px] font-semibold text-[#244a40]">
                  <CheckCircle size={12} weight="fill" />
                  {reviewsMeta?.isLiveConfigured
                    ? "Google Places API Connected"
                    : "Local Sync Cache Active"}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#4c5955]">
                Rating: <strong>{reviewsMeta?.rating.toFixed(1) || "4.9"}</strong> ({reviewsMeta?.totalReviews || 186} reviews) · Cached entries:{" "}
                <strong>{reviewsMeta?.reviews.length || 0}</strong> · Storage:{" "}
                <strong className="font-mono">{storageMode}</strong>
              </p>
            </div>

            <button
              type="button"
              onClick={handleSyncReviews}
              disabled={syncingReviews}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1d2624] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#244a40] disabled:opacity-60"
            >
              <ArrowsClockwise
                size={16}
                weight="bold"
                className={syncingReviews ? "animate-spin" : ""}
              />
              {syncingReviews ? "Syncing..." : "Sync Google Reviews Now"}
            </button>
          </div>

          {syncBanner && (
            <p className="mt-3 rounded-xl border border-[#d6e3dc] bg-[#f3f6f4] px-3.5 py-2 text-xs text-[#244a40]">
              {syncBanner}
            </p>
          )}
        </section>

        {/* Enquiries Stats + Filters */}
        <section className="rounded-2xl border border-[#dbe4df] bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {(["all", "new", "contacted", "quoted", "completed"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStatusFilter(st);
                      void loadEnquiries(passcode, st, searchQuery);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                      statusFilter === st
                        ? "bg-[#1d2624] text-white"
                        : "border border-[#dce4df] bg-[#f7faf8] text-[#4c5955] hover:bg-[#eef4f0]"
                    }`}
                  >
                    {st} ({counts[st] || 0})
                  </button>
                )
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void loadEnquiries(passcode, statusFilter, searchQuery);
              }}
              className="flex items-center gap-2"
            >
              <div className="relative">
                <MagnifyingGlass
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6c7a76]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, ref..."
                  className="rounded-xl border border-[#cbd5cf] bg-white py-2 pl-9 pr-3 text-xs focus:border-[#244a40] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl border border-[#dce4df] bg-[#f7faf8] px-3 py-2 text-xs font-semibold hover:bg-[#eef4f0]"
              >
                Search
              </button>
            </form>
          </div>

          {enquiries.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#cbd5cf] bg-[#f9fbfa] p-10 text-center">
              <p className="text-sm font-semibold text-[#161d1b]">
                No enquiries found for this filter yet.
              </p>
              <p className="mt-1 text-xs text-[#6c7a76]">
                Submit an enquiry from the storefront to see it appear here immediately.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {enquiries.map((enq) => {
                const customerWhatsApp = buildWhatsAppDeepLink(
                  `Hello ${enq.name}, regarding your Chitraved Flex Printing enquiry (${enq.ref_code}) for ${enq.item_name}:`,
                  normalizeIndianPhone(enq.phone)
                );
                return (
                  <div
                    key={enq.id}
                    className="rounded-2xl border border-[#e2e8e4] bg-[#f9fbfa] p-4 transition hover:bg-white"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#244a40]">
                            {enq.ref_code}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                              STATUS_STYLES[enq.status]
                            }`}
                          >
                            {enq.status}
                          </span>
                          <span className="text-xs text-[#6c7a76]">
                            {new Date(enq.created_at).toLocaleString("en-IN")}
                          </span>
                        </div>

                        <h3 className="mt-1.5 text-sm font-bold text-[#161d1b]">
                          {enq.name} · {enq.phone}
                          {enq.email ? ` · ${enq.email}` : ""}
                        </h3>
                        <p className="mt-1 text-xs font-semibold text-[#244a40]">
                          {enq.item_name}
                          {enq.dimensions ? ` | Size: ${enq.dimensions}` : ""}
                          {enq.quantity ? ` | Qty: ${enq.quantity}` : ""}
                          {enq.material_finish ? ` | ${enq.material_finish}` : ""}
                          {enq.urgency ? ` | ${enq.urgency}` : ""}
                        </p>
                        {enq.message && (
                          <p className="mt-1.5 text-xs text-[#4c5955]">
                            &ldquo;{enq.message}&rdquo;
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Status for ${enq.ref_code}`}
                          value={enq.status}
                          onChange={(e) =>
                            handleStatusChange(
                              enq.id,
                              e.target.value as EnquiryRecord["status"]
                            )
                          }
                          className="rounded-xl border border-[#cbd5cf] bg-white px-2.5 py-1.5 text-xs font-semibold"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="quoted">Quoted</option>
                          <option value="completed">Completed</option>
                        </select>

                        <a
                          href={customerWhatsApp}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1fa855] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#198f48]"
                        >
                          <WhatsappLogo size={15} weight="fill" />
                          Reply
                        </a>

                        <button
                          type="button"
                          onClick={() => handleDelete(enq.id)}
                          aria-label={`Delete ${enq.ref_code}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50"
                        >
                          <Trash size={14} weight="bold" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
