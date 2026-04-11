import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/layout/footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header bar */}
      <header className="relative bg-white text-foreground border-b px-4 md:px-8">
        <div className="flex h-14 items-center px-6">
          <Image
            src="/logo-and-icons/header-logo.png"
            alt="AKIJ RESOURCE"
            width={130}
            height={36}
            className="h-8 w-auto"
            priority
          />
          <span className="absolute left-1/2 -translate-x-1/2 text-lg font-medium tracking-wide text-foreground">
            Akij Resource
          </span>
        </div>
      </header>

      {/* Main content — centered login selector */}
      <main className="flex-1 flex items-center justify-center bg-muted/30">
        <div className="w-full max-w-md text-center space-y-8 px-4">
          <h1 className="text-2xl font-bold">Sign In</h1>

          <p className="text-muted-foreground">
            Choose your role to continue
          </p>

          <div className="flex flex-col gap-4">
            <Link href="/employer/login">
              <Button size="lg" className="w-full text-base">
                Employer Login
              </Button>
            </Link>
            <Link href="/candidate/login">
              <Button size="lg" variant="outline" className="w-full text-base">
                Candidate Login
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
