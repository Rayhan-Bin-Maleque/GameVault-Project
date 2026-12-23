import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/custom_components/ThemeToggle";

export default function AuthHeader() {
  return (
    <header className="nav-pattern flex h-28 items-center justify-between after:pointer-events-none after:absolute after:via-accent/60 after:from-transparent after:to-transparent after:inset-x-0 after:bottom-0 after:h-px after:bg-linear-to-r px-4 sm:px-14">
      <div className="flex items-center gap-2 sm:gap-4">
        <Image
          src="/logo.svg"
          alt=""
          width={77}
          height={56}
          className="h-10 w-auto sm:h-14"
        />
        <span className="font-logo text-xl font-bold max-[374px]:sr-only sm:text-4xl">GameVault</span>
      </div>

      <div className="flex items-center gap-3 sm:gap-6">
        <ThemeToggle />
        <Link href="/" className="py-2 whitespace-nowrap text-muted hover:text-foreground">
          ← <span className="hidden sm:inline">Back to store</span>
          <span className="sm:hidden">Store</span>
        </Link>
      </div>
    </header>
  );
}
