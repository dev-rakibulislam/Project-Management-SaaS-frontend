"use client";

import { usePathname } from "next/navigation";

import { UserNav } from "@/components/dashboard/user-nav";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { dashboardNavigation } from "@/config/navigation";

type DashboardHeaderProps = {
  user: {
    name?: string | null;
    email?: string | null;
  };
};

function getPageTitle(pathname: string) {
  const match = dashboardNavigation.find((item) =>
    item.href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  return match?.title ?? "Dashboard";
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-1 hidden h-4 self-auto sm:block"
        />
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold">{title}</h1>
        </div>
      </div>
      <UserNav name={user.name} email={user.email} />
    </header>
  );
}
