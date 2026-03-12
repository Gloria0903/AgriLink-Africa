import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Leaf, LogOut, Menu, User, Home, Sprout, CloudRain, BookOpen, Store, ShoppingBasket } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout, isAuthenticated } = useAuth();
  const [location] = useLocation();

  const isFarmer = user?.role === "farmer";
  const isBuyer = user?.role === "buyer";

  const farmerLinks = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/produce/my", label: "My Produce", icon: Sprout },
    { href: "/records", label: "Farm Records", icon: BookOpen },
    { href: "/disease", label: "Disease Check", icon: Leaf },
    { href: "/weather", label: "Weather", icon: CloudRain },
    { href: "/profile", label: "Profile", icon: User },
  ];

  const buyerLinks = [
    { href: "/marketplace", label: "Marketplace", icon: Store },
    { href: "/dashboard", label: "My Orders", icon: ShoppingBasket },
  ];

  const links = isFarmer ? farmerLinks : isBuyer ? buyerLinks : [];

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = location === link.href;
        return (
          <Link 
            key={link.href} 
            href={link.href}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
              isActive 
                ? "bg-primary text-primary-foreground font-medium shadow-md shadow-primary/20" 
                : "text-foreground hover:bg-secondary hover:text-secondary-foreground"
            } ${mobile ? "text-lg py-3" : "text-sm"}`}
          >
            <Icon className="w-4 h-4" />
            {link.label}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 glass-panel">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all duration-300">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-foreground hidden sm:block">
              AgriLink <span className="text-primary">Africa</span>
            </span>
          </Link>

          {isAuthenticated ? (
            <>
              <nav className="hidden md:flex items-center gap-1">
                <NavLinks />
              </nav>
              
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-3 text-sm border-l border-border pl-4 ml-2">
                  <span className="font-medium text-foreground">{user.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-accent/20 text-accent-foreground text-xs font-bold uppercase tracking-wider">
                    {user.role}
                  </span>
                </div>
                <Button variant="ghost" size="icon" onClick={logout} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                  <LogOut className="w-5 h-5" />
                </Button>

                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="md:hidden">
                      <Menu className="w-6 h-6" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[300px] sm:w-[400px] border-r border-border bg-background">
                    <div className="flex flex-col gap-6 mt-8">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-foreground">{user.name}</p>
                          <p className="text-sm text-muted-foreground capitalize">{user.role}</p>
                        </div>
                      </div>
                      <nav className="flex flex-col gap-2">
                        <NavLinks mobile />
                      </nav>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" className="font-semibold hidden sm:flex">Log In</Button>
              </Link>
              <Link href="/register">
                <Button className="font-semibold shadow-lg shadow-primary/20">Get Started</Button>
              </Link>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>
      
      <footer className="border-t border-border bg-card py-8 mt-auto">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm flex flex-col sm:flex-row justify-between items-center">
          <p>© {new Date().getFullYear()} AgriLink Africa. Empowering farmers.</p>
          <div className="flex gap-4 mt-4 sm:mt-0">
            <span className="hover:text-primary cursor-pointer">Terms</span>
            <span className="hover:text-primary cursor-pointer">Privacy</span>
            <span className="hover:text-primary cursor-pointer">Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
