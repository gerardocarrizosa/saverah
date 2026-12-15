import Link from "next/link";
import { MobileNav } from "@/components/MobileNav";
import { DesktopNav } from "@/components/DesktopNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-base-100">
      {/* Fixed Top Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-base-100 flex justify-between items-center w-full px-6 py-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="text-xl font-extrabold text-base-content tracking-tighter font-(family-name:--font-headline)"
          >
            Saverah
          </Link>
        </div>

        {/* Desktop Menu */}
        <DesktopNav />
      </header>

      <main className="pt-18 pb-24 px-4 sm:px-6 max-w-7xl mx-auto w-full lg:pb-8">
        {children}
      </main>

      {/* Bottom Navigation - Mobile/Tablet Only */}
      <MobileNav />
    </div>
  );
}
