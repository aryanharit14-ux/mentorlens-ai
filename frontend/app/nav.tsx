"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScanEye, CodeXml, Columns2 } from "lucide-react";
export default function Nav() {
  const path = usePathname();
  return (
    <header>
      <div className="wrap">
        <Link href="/" className="brand">
          <ScanEye size={32} />
          MentorLens
        </Link>
        <nav>
          <Link
            href="/library"
            aria-current={
              path === "/library" || path.startsWith("/solve")
                ? "page"
                : undefined
            }
          >
            Library
          </Link>
          <Link
            aria-current={
              path === "/" || path.startsWith("/practice") ? "page" : undefined
            }
            href="/practice/binary-search"
          >
            <CodeXml />
            Practice
          </Link>
          <Link
            aria-current={path === "/review" ? "page" : undefined}
            href="/review"
          >
            <Columns2 />
            Review
          </Link>
          <Link
            href="/progress"
            aria-current={path === "/progress" ? "page" : undefined}
          >
            Progress
          </Link>
          <Link
            href="/evaluation"
            aria-current={path === "/evaluation" ? "page" : undefined}
          >
            Lab
          </Link>
        </nav>
        <span className="guest">Python practice</span>
      </div>
    </header>
  );
}
