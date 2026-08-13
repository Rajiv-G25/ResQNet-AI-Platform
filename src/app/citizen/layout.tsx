"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Home, FileText, Map, BookOpen, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/citizen", icon: Home, label: "Home", exact: true },
  { href: "/citizen/report", icon: Phone, label: "Report" },
  { href: "/citizen/my-reports", icon: FileText, label: "My Reports" },
  { href: "/citizen/map", icon: Map, label: "Map" },
  { href: "/citizen/safety", icon: BookOpen, label: "Safety" },
];

export default function CitizenLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top nav */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-50">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/citizen" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm leading-none">ResQNet</div>
              <div className="text-slate-500 text-xs">Citizen Emergency Portal</div>
            </div>
          </Link>
          <Link href="/" className="text-slate-500 text-xs hover:text-slate-700">← Back to Home</Link>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        {children}
      </main>

      {/* Bottom nav */}
      <nav className="bg-white border-t border-slate-200 sticky bottom-0 z-50">
        <div className="max-w-2xl mx-auto flex">
          {navItems.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex-1 flex flex-col items-center py-3 gap-1 text-xs font-medium transition-colors",
                  active ? "text-red-500" : "text-slate-500 hover:text-slate-700"
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
