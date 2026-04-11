"use client";

import Image from "next/image";
import { Phone, Mail } from "lucide-react";

/**
 * Footer matching the figma design — dark navy bar with
 * "Powered by AKIJ RESOURCE" on left, helpline info on right.
 *
 * Demonstrates closure: the JSX factory functions close over
 * the component scope. The component itself is a block-scoped
 * const (no hoisting beyond this module).
 */
export function Footer() {
  return (
    <footer className="bg-navy text-navy-foreground mt-auto px-4 md:px-8">
      <div className="container flex flex-col sm:flex-row items-center justify-between gap-3 py-3 text-sm">
        {/* Left: Powered by */}
        <div className="flex items-center gap-2">
          <span className="text-white/70">Powered by</span>
          <Image
            src="/logo-and-icons/footer-logo.png"
            alt="AKIJ RESOURCE"
            width={120}
            height={32}
            className="h-6 w-auto"
          />
        </div>

        {/* Right: Helpline */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-white/80">
          <span className="font-medium">Helpline</span>
          <div className="flex items-center gap-1">
            <Phone className="h-3.5 w-3.5" />
            <span className="text-xs">+88 011020202505</span>
          </div>
          <div className="flex items-center gap-1">
            <Mail className="h-3.5 w-3.5" />
            <span className="text-xs">support@akij.work</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
