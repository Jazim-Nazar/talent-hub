import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  ClipboardList,
  LogOut,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
}

interface LayoutProps {
  children: React.ReactNode;
  navItems: NavItem[];
  basePath: string;
  title: string;
}

export function AppLayout({ children, navItems, basePath, title }: LayoutProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === basePath) return location === href;
    return location.startsWith(href);
  };

  const NavLinks = () => (
    <div className="flex flex-col space-y-1">
      {navItems.map((item) => (
        <Link key={item.href} href={item.href}>
          <div
            onClick={() => setMobileMenuOpen(false)}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer",
              isActive(item.href)
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {item.icon}
            {item.title}
          </div>
        </Link>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex w-full">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <Link href="/">
            <span className="text-lg font-bold tracking-tight text-primary cursor-pointer hover:opacity-80">
              Campus Talent
            </span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto py-4 px-3">
          <div className="mb-4 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {title}
          </div>
          <NavLinks />
        </div>
        <div className="p-4 border-t border-border">
          <Link href="/">
            <div className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer rounded-md hover:bg-muted transition-colors">
              <LogOut className="h-4 w-4" />
              Exit {title}
            </div>
          </Link>
        </div>
      </aside>

      {/* Mobile Header & Sidebar */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 md:hidden flex items-center justify-between px-4 border-b border-border bg-card">
          <Link href="/">
            <span className="text-lg font-bold text-primary cursor-pointer">Campus Talent</span>
          </Link>
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0 flex flex-col">
              <div className="h-16 flex items-center px-6 border-b border-border">
                <span className="text-lg font-bold tracking-tight text-primary">
                  Campus Talent
                </span>
              </div>
              <div className="flex-1 overflow-y-auto py-4 px-3">
                <div className="mb-4 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {title}
                </div>
                <NavLinks />
              </div>
              <div className="p-4 border-t border-border">
                <Link href="/">
                  <div
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer rounded-md hover:bg-muted transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Exit {title}
                  </div>
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="mx-auto max-w-6xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const navItems = [
    { title: "Dashboard", href: "/admin", icon: <LayoutDashboard className="h-4 w-4" /> },
    { title: "Students", href: "/admin/students", icon: <Users className="h-4 w-4" /> },
    { title: "Companies", href: "/admin/companies", icon: <Building2 className="h-4 w-4" /> },
    { title: "Projects", href: "/admin/projects", icon: <Briefcase className="h-4 w-4" /> },
    { title: "Assignments", href: "/admin/assignments", icon: <ClipboardList className="h-4 w-4" /> },
  ];

  return <AppLayout basePath="/admin" title="Admin Portal" navItems={navItems}>{children}</AppLayout>;
}

export function StudentLayout({ children, studentId }: { children: React.ReactNode; studentId: string }) {
  const navItems = [
    { title: "My Dashboard", href: `/student/${studentId}`, icon: <LayoutDashboard className="h-4 w-4" /> },
    { title: "Browse Projects", href: "/projects", icon: <Briefcase className="h-4 w-4" /> },
  ];

  return <AppLayout basePath={`/student/${studentId}`} title="Student Portal" navItems={navItems}>{children}</AppLayout>;
}

export function CompanyLayout({ children, companyId }: { children: React.ReactNode; companyId: string }) {
  const navItems = [
    { title: "Company Dashboard", href: `/company/${companyId}`, icon: <LayoutDashboard className="h-4 w-4" /> },
  ];

  return <AppLayout basePath={`/company/${companyId}`} title="Company Portal" navItems={navItems}>{children}</AppLayout>;
}

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="h-16 border-b border-border bg-card flex items-center px-4 md:px-8 justify-between">
        <Link href="/">
          <span className="text-xl font-bold tracking-tight text-primary cursor-pointer">
            Campus Talent
          </span>
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/projects">
            <span className="text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
              Browse Projects
            </span>
          </Link>
          <Link href="/">
            <Button variant="outline" size="sm">Login Hub</Button>
          </Link>
        </nav>
      </header>
      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}
