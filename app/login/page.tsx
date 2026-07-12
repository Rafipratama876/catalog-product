"use client";

import { useState } from "react";
import Link from "next/link";
import { HiOutlineMail, HiOutlineLockClosed, HiEye, HiEyeOff } from "react-icons/hi";
import Breadcrumb from "@/components/Breadcrumb";
import Reveal from "@/components/Reveal";
import { Spinner } from "@/components/Skeletons";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // Browsing the catalog never requires login — this only identifies
    // returning customers for future features (wishlist, order history).
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 900);
  }

  return (
    <div className="container-content pt-32 pb-24">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Login" }]} />

      <div className="max-w-md mx-auto">
        <Reveal className="text-center mb-10">
          <p className="eyebrow mb-3">Customer Access</p>
          <h1 className="font-display text-4xl text-ivory">Login</h1>
          <p className="text-muted mt-3 text-sm">
            You never need to log in to browse the catalog — this just
            saves your details for future orders.
          </p>
        </Reveal>

        <Reveal delay={0.08} className="label-frame bg-surface p-8">
          {submitted ? (
            <div className="text-center py-6">
              <p className="font-display text-xl text-brass mb-2">
                You&apos;re signed in.
              </p>
              <p className="text-muted text-sm">
                This is a demo form — no account was actually created.
              </p>
              <Link href="/products" className="btn-outline mt-6 inline-flex">
                Continue Browsing
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="eyebrow block mb-2">
                  Email
                </label>
                <div className="relative">
                  <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="w-full bg-canvas border border-line pl-11 pr-4 py-3.5 text-sm text-ivory placeholder:text-muted focus:border-brass outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="eyebrow block mb-2">
                  Password
                </label>
                <div className="relative">
                  <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    className="w-full bg-canvas border border-line pl-11 pr-11 py-3.5 text-sm text-ivory placeholder:text-muted focus:border-brass outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-brass p-1"
                  >
                    {showPassword ? <HiEyeOff /> : <HiEye />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-muted cursor-pointer">
                  <input
                    type="checkbox"
                    className="accent-brass w-4 h-4"
                  />
                  Remember me
                </label>
                <a href="#" className="text-brass hover:text-ivory transition-colors">
                  Forgot password?
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full !py-4 disabled:opacity-60"
              >
                {loading ? <Spinner /> : "Log In"}
              </button>
            </form>
          )}
        </Reveal>

        <p className="text-center text-sm text-muted mt-8">
          Prefer to just browse?{" "}
          <Link href="/products" className="text-brass hover:text-ivory transition-colors">
            View the catalog →
          </Link>
        </p>
      </div>
    </div>
  );
}
