import Link from "next/link";
import { profile } from "@/content/profile";
import { Download, Mail } from "@/components/ui/icons";

const link =
  "inline-flex min-h-11 items-center gap-1.5 rounded-md px-2.5 text-sm text-muted transition-colors duration-150 hover:text-fg sm:px-3";

export function Header({ page = "tv" }: { page?: "tv" | "cv" }) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-border bg-bg">
      <div className="mx-auto flex h-14 w-full max-w-[100rem] items-center justify-between gap-2 px-5 sm:px-8 lg:px-10">
        <Link href="/" className="flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold tracking-[-0.01em] whitespace-nowrap text-fg">
          <span aria-hidden="true" className="font-mono text-xs text-accent">NN-TV</span>
          {profile.name}
          {/* Fasten-seatbelt sign: lights up when the cabin (3D) is ready. */}
          <svg aria-hidden="true" viewBox="0 0 24 24" className="seatbelt ml-1 size-4 text-subtle" fill="currentColor">
            <circle cx="12" cy="4.5" r="2.5" />
            <path d="M8 9h8l1.5 7H15l-.6 6h-4.8L9 16H6.5Z" />
            <path d="M7.5 9.5 16.5 17" stroke="#0a0a0b" strokeWidth="1.6" />
          </svg>
        </Link>
        <nav aria-label="Primary">
          <ul className="flex items-center">
            <li>
              {page === "tv" ? (
                <Link href="/cv" className={link}>
                  Recruiter mode
                </Link>
              ) : (
                <Link href="/" className={link}>
                  Back to the TV
                </Link>
              )}
            </li>
            <li className="hidden sm:block">
              <a href={profile.cvHref} download className={link}>
                <Download />
                CV
              </a>
            </li>
            <li>
              <a href={`mailto:${profile.email}`} className={link}>
                <Mail />
                <span className="max-sm:sr-only">Email</span>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
