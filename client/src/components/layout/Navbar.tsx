import { Link, useLocation } from "wouter";
import { ShoppingBag, User, Cake, Heart, LogOut, Menu } from "lucide-react";
import { useCart } from "@/store/use-cart";
import { useAuth, useLogout } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Navbar() {
  const { setIsOpen, getCartCount } = useCart();
  const { user } = useAuth();
  const logout = useLogout();
  const [, setLocation] = useLocation();
  const cartCount = getCartCount();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => setLocation("/"),
    });
  };

  const NavLinks = () => (
    <>
      <Link href="/" className="text-foreground/80 hover:text-primary transition-colors font-medium">
        Catalog
      </Link>
      <Link href="/dream-station" className="text-foreground/80 hover:text-primary transition-colors font-medium flex items-center gap-1">
        <Cake className="w-4 h-4" /> The Dream Station
      </Link>
    </>
  );

  return (
    <nav className="sticky top-0 z-50 glass-effect border-b border-border/50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Mobile Menu */}
          <div className="flex items-center md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <button className="p-2 -ml-2 text-foreground/80 hover:text-primary">
                  <Menu className="h-6 w-6" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px] bg-background">
                <div className="flex flex-col gap-6 mt-8">
                  <Link href="/" className="text-2xl font-serif font-bold text-foreground">
                    VelvetVibe
                  </Link>
                  <div className="flex flex-col gap-4 text-lg">
                    <NavLinks />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Logo */}
          <div className="flex-shrink-0 flex items-center justify-center md:justify-start flex-1 md:flex-none">
            <Link href="/" className="text-3xl font-serif font-bold tracking-tight text-foreground hover:opacity-80 transition-opacity">
              Velvet<span className="text-primary">Vibe</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            <NavLinks />
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="p-2 text-foreground/80 hover:text-primary transition-colors rounded-full hover:bg-primary/10">
                    <User className="w-5 h-5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 bg-card border-border shadow-lg rounded-xl">
                  <div className="px-3 py-2 text-sm text-muted-foreground truncate">
                    Signed in as <span className="font-semibold text-foreground">{user.username}</span>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setLocation("/profile")} className="cursor-pointer">
                    <User className="w-4 h-4 mr-2" /> Profile & Orders
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation("/profile?tab=wishlist")} className="cursor-pointer">
                    <Heart className="w-4 h-4 mr-2" /> Wishlist
                  </DropdownMenuItem>
                  {user.role === 'admin' && (
                    <DropdownMenuItem onClick={() => setLocation("/admin")} className="cursor-pointer font-medium text-primary">
                      Dashboard (Admin)
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:bg-destructive/10">
                    <LogOut className="w-4 h-4 mr-2" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/auth" className="text-sm font-semibold text-foreground/80 hover:text-primary transition-colors">
                Sign In
              </Link>
            )}

            <button 
              onClick={() => setIsOpen(true)}
              className="p-2 relative text-foreground/80 hover:text-primary transition-colors rounded-full hover:bg-primary/10"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
