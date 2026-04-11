"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store";
import { ChevronDown, LogOut, Menu, X } from "lucide-react";
import { useState, useCallback } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  navLabel?: string;
}

export function Header({ navLabel }: HeaderProps) {
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const logoHref =
    isAuthenticated && user
      ? user.role === "employer"
        ? "/employer/dashboard"
        : "/candidate/dashboard"
      : "/";

  // Closure: handleLogout captures router and logout from outer scope
  const handleLogout = useCallback(
    function performLogout() {
      logout();
      router.push("/");
    },
    [logout, router]
  );

  // Closure: toggle uses setState from the enclosing scope
  const toggleMobileMenu = useCallback(function toggleMenu() {
    setMobileMenuOpen(function flipState(prev) {
      return !prev;
    });
  }, []);

  // Function declaration (hoisted) — available before invocation in this module scope
  function getInitials(name: string) {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-white text-foreground border-b px-4 md:px-8">
      <div className="container flex h-14 items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <Link href={logoHref} className="flex items-center shrink-0">
            <Image
              src="/logo-and-icons/header-logo.png"
              alt="AKIJ RESOURCE"
              width={130}
              height={36}
              className="h-8 w-auto"
              priority
            />
          </Link>

          {/* Nav label - desktop */}
          {navLabel && (
            <span className="hidden md:inline-block text-sm text-foreground/70">
              {navLabel}
            </span>
          )}
        </div>

        {/* Desktop user info */}
        {isAuthenticated && user && (
          <div className="hidden md:flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-foreground text-xs font-semibold">
                    {getInitials(user.name)}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-foreground leading-tight">
                      {user.name}
                    </p>
                    <p className="text-xs text-foreground/60 leading-tight">
                      Ref. ID - {user.id}
                    </p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-foreground/60" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        {/* Mobile menu button */}
        {isAuthenticated && user && (
          <button
            className="md:hidden text-foreground"
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        )}
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && isAuthenticated && user && (
        <div className="md:hidden border-t border-border px-4 py-3 space-y-3 bg-white">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-foreground text-xs font-semibold">
              {getInitials(user.name)}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{user.name}</p>
              <p className="text-xs text-foreground/60">Ref. ID - {user.id}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full text-foreground border-border hover:bg-muted"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      )}
    </header>
  );
}
