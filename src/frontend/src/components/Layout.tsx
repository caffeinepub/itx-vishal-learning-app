import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  User,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { login, clear, identity, isLoggingIn } = useInternetIdentity();
  const { data: isAdmin } = useIsAdmin();
  const [menuOpen, setMenuOpen] = useState(false);
  const isLoggedIn = !!identity;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 group"
            data-ocid="nav.link"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
              <GraduationCap className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold text-lg text-foreground leading-tight">
              ITX <span className="text-primary">Vishal</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              className="px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              data-ocid="nav.home.link"
            >
              Home
            </Link>
            <Link
              to="/courses"
              className="px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              data-ocid="nav.courses.link"
            >
              Courses
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                data-ocid="nav.admin.link"
              >
                Admin
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            {isLoggedIn ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary text-sm">
                  <User className="w-4 h-4 text-primary" />
                  <span className="text-muted-foreground max-w-[120px] truncate">
                    {identity.getPrincipal().toString().slice(0, 12)}…
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clear}
                  className="gap-1 text-muted-foreground hover:text-foreground"
                  data-ocid="nav.logout.button"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                onClick={login}
                disabled={isLoggingIn}
                className="gap-1"
                data-ocid="nav.login.button"
              >
                <LogIn className="w-4 h-4" />
                {isLoggingIn ? "Logging in…" : "Login"}
              </Button>
            )}
          </div>

          <button
            type="button"
            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            data-ocid="nav.menu.toggle"
          >
            {menuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-border bg-background px-4 py-3 flex flex-col gap-2">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-secondary text-sm"
              data-ocid="mobile.nav.home.link"
            >
              <BookOpen className="w-4 h-4" /> Home
            </Link>
            <Link
              to="/courses"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-secondary text-sm"
              data-ocid="mobile.nav.courses.link"
            >
              <BookOpen className="w-4 h-4" /> Courses
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-secondary text-sm"
                data-ocid="mobile.nav.admin.link"
              >
                <LayoutDashboard className="w-4 h-4" /> Admin
              </Link>
            )}
            {isLoggedIn ? (
              <button
                type="button"
                onClick={() => {
                  clear();
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-secondary text-sm text-left text-destructive"
                data-ocid="mobile.nav.logout.button"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  login();
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-md bg-primary/10 text-primary text-sm"
                data-ocid="mobile.nav.login.button"
              >
                <LogIn className="w-4 h-4" /> Login
              </button>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-card/50 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} ITX Vishal Learning App. Built with
            love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
