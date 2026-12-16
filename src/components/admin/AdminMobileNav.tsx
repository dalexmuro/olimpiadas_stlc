"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { UserRole } from "@/db/schema";
import type { AdminNavTab } from "@/lib/admin-access";

interface AdminMobileNavProps {
  role: UserRole;
  sharedTabs: AdminNavTab[];
  readOnlyForAdminTabs: AdminNavTab[];
  superadminOnlyTabs: AdminNavTab[];
}

export function AdminMobileNav({
  role,
  sharedTabs,
  readOnlyForAdminTabs,
  superadminOnlyTabs,
}: AdminMobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const allTabs = [
    ...sharedTabs,
    ...readOnlyForAdminTabs,
    ...superadminOnlyTabs,
  ];
  const normalized = pathname.replace(/\/+$/, "") || "/admin";
  const activeTab =
    allTabs.find((tab) =>
      tab.href === "/admin"
        ? normalized === "/admin"
        : normalized === tab.href || normalized.startsWith(`${tab.href}/`)
    ) ?? allTabs[0];

  const isTabActive = (href: string) =>
    href === "/admin"
      ? normalized === "/admin"
      : normalized === href || normalized.startsWith(`${href}/`);

  return (
    <div className="mb-6 lg:hidden">
      <div className="overflow-hidden rounded-[20px] border border-rule bg-surface shadow-card">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls="admin-mobile-nav-panel"
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
        >
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold tracking-display text-ink">
              {activeTab?.label ?? "Panel de administración"}
            </p>
            <p className="text-xs text-muted">
              {role === "SUPERADMIN"
                ? "Superadministrador"
                : "Administrador del concurso"}
            </p>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rule bg-paper-2 px-3 py-1.5 text-xs font-semibold text-ink">
            <span>{open ? "Cerrar" : "Secciones"}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                open ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </span>
        </button>

        {open && (
          <nav
            id="admin-mobile-nav-panel"
            aria-label="Navegación móvil de administración"
            className="border-t border-rule"
          >
            <div className="flex flex-col gap-0.5 px-4 py-3">
              {sharedTabs.map((tab) => (
                <Link
                  key={tab.href}
                  href={tab.href}
                  onClick={() => setOpen(false)}
                  aria-current={isTabActive(tab.href) ? "page" : undefined}
                  className={`riso-nav-link self-start ${
                    isTabActive(tab.href)
                      ? "font-semibold text-accent-deep"
                      : ""
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>

            {readOnlyForAdminTabs.length > 0 && (
              <div className="flex flex-col gap-0.5 border-t border-rule bg-accent-soft px-4 py-3">
                {readOnlyForAdminTabs.map((tab) => (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    onClick={() => setOpen(false)}
                    aria-current={isTabActive(tab.href) ? "page" : undefined}
                    className={`riso-nav-link self-start ${
                      isTabActive(tab.href)
                        ? "font-semibold text-accent-deep"
                        : ""
                    }`}
                  >
                    {tab.label}
                  </Link>
                ))}
              </div>
            )}

            {superadminOnlyTabs.length > 0 && (
              <div className="flex flex-col gap-0.5 border-t border-rule bg-accent/20 px-4 py-3">
                {superadminOnlyTabs.map((tab) => (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    onClick={() => setOpen(false)}
                    aria-current={isTabActive(tab.href) ? "page" : undefined}
                    className={`riso-nav-link self-start ${
                      isTabActive(tab.href)
                        ? "font-semibold text-accent-deep"
                        : ""
                    }`}
                  >
                    {tab.label}
                  </Link>
                ))}
              </div>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
