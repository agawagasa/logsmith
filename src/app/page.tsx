import Link from "next/link";
import { auth } from "@/lib/auth";
import { GitBranch, Zap, Globe, CheckCircle } from "lucide-react";

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Nav */}
      <nav className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-2 font-bold text-lg">
          <GitBranch className="h-5 w-5 text-emerald-400" />
          Logsmith
        </div>
        <div className="flex items-center gap-4">
          {session ? (
            <Link
              href="/dashboard"
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/api/auth/signin"
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              Sign in with GitHub
            </Link>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-block bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium px-3 py-1 rounded-full mb-6">
          AI-powered changelog generation
        </div>
        <h1 className="text-5xl font-bold tracking-tight mb-6 leading-tight">
          Ship faster.{" "}
          <span className="text-emerald-400">Write changelogs automatically.</span>
        </h1>
        <p className="text-xl text-zinc-400 mb-10 max-w-2xl mx-auto">
          Connect your GitHub repo. Logsmith watches every push and generates a clean,
          human-readable changelog entry — powered by Claude AI. No more writing changelogs
          by hand.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href={session ? "/dashboard" : "/api/auth/signin"}
            className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-8 py-3 rounded-xl text-lg transition-colors"
          >
            Get started free
          </Link>
          <Link
            href="#pricing"
            className="text-zinc-400 hover:text-white px-8 py-3 rounded-xl text-lg transition-colors"
          >
            See pricing
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-center mb-12 text-zinc-100">
          How it works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: <GitBranch className="h-6 w-6 text-emerald-400" />,
              title: "Connect your repo",
              desc: "Sign in with GitHub and add your repository in one click.",
            },
            {
              icon: <Zap className="h-6 w-6 text-emerald-400" />,
              title: "Push code as usual",
              desc: "Every push triggers Logsmith. Claude reads your commits and writes the changelog.",
            },
            {
              icon: <Globe className="h-6 w-6 text-emerald-400" />,
              title: "Share with users",
              desc: "Your changelog lives at a public URL. Embed it anywhere.",
            },
          ].map((step) => (
            <div
              key={step.title}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-6"
            >
              <div className="mb-4">{step.icon}</div>
              <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
              <p className="text-zinc-400 text-sm">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-center mb-12 text-zinc-100">Pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8">
            <div className="text-zinc-400 font-medium mb-2">Free</div>
            <div className="text-4xl font-bold mb-6">
              $0<span className="text-lg text-zinc-500 font-normal">/mo</span>
            </div>
            <ul className="space-y-3 mb-8">
              {["1 project", "Unlimited changelog entries", "Public changelog page"].map(
                (f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-zinc-300">
                    <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                    {f}
                  </li>
                )
              )}
            </ul>
            <Link
              href={session ? "/dashboard" : "/api/auth/signin"}
              className="block text-center border border-zinc-700 hover:border-zinc-500 text-zinc-300 font-medium px-6 py-2 rounded-lg transition-colors"
            >
              Get started
            </Link>
          </div>

          <div className="bg-zinc-900 border border-emerald-500/40 rounded-xl p-8 relative">
            <div className="absolute top-4 right-4 bg-emerald-500 text-black text-xs font-bold px-2 py-1 rounded-full">
              POPULAR
            </div>
            <div className="text-emerald-400 font-medium mb-2">Pro</div>
            <div className="text-4xl font-bold mb-6">
              $15<span className="text-lg text-zinc-500 font-normal">/mo</span>
            </div>
            <ul className="space-y-3 mb-8">
              {[
                "Unlimited projects",
                "Unlimited changelog entries",
                "Public changelog page",
                "Email digest notifications",
                "Priority support",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-zinc-300">
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href={session ? "/dashboard" : "/api/auth/signin"}
              className="block text-center bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-6 py-2 rounded-lg transition-colors"
            >
              Upgrade to Pro
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-800 py-8 text-center text-zinc-600 text-sm">
        © 2026 Logsmith. Built with Claude AI.
      </footer>
    </div>
  );
}
