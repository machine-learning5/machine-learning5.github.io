import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Gift, Menu, ShoppingCart, User, LogOut } from "lucide-react";
import { useCart } from "@/contexts/cart-context";
import { useAuth } from "@/contexts/auth-context";
import CartSidebar from "./cart-sidebar";
import AuthModal from "./auth-modal";

export default function Navigation() {
  const [location] = useLocation();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { itemCount } = useCart();
  const { user, logout } = useAuth();

  const navItems = [
    { path: "/", label: "Accueil" },
    { path: "/products", label: "Produits" },
    { path: "/lottery", label: "Loterie" },
    { path: "/seller", label: "Devenir Vendeur" },
  ];

  return (
    <>
      <nav className="bg-white shadow-lg sticky top-0 z-50" data-testid="navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" data-testid="link-home">
              <div className="flex items-center cursor-pointer">
                <div className="bg-gradient-to-r from-primary to-accent p-2 rounded-xl">
                  <Gift className="text-white text-xl" />
                </div>
                <span className="ml-3 text-2xl font-poppins font-bold text-dark">
                  ShopLoto
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    href={item.path}
                    data-testid={`link-${item.label.toLowerCase().replace(' ', '-')}`}
                  >
                    <span
                      className={`px-3 py-2 rounded-md text-sm font-medium transition duration-300 cursor-pointer ${
                        location === item.path
                          ? "text-primary"
                          : "text-dark hover:text-primary"
                      }`}
                    >
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Side Icons */}
            <div className="flex items-center space-x-4">
              {/* Cart Icon */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsCartOpen(true)}
                className="relative text-dark hover:text-primary"
                data-testid="button-cart"
              >
                <ShoppingCart className="text-xl" />
                {itemCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 bg-primary text-white text-xs w-5 h-5 flex items-center justify-center p-0 min-w-0">
                    {itemCount}
                  </Badge>
                )}
              </Button>

              {/* User Account */}
              {user ? (
                <div className="flex items-center space-x-2">
                  <Link href="/settings" data-testid="link-settings">
                    <Button variant="ghost" className="flex items-center space-x-2 text-dark hover:text-primary">
                      <User className="text-xl" />
                      <span className="hidden md:block text-sm">{user.name}</span>
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={logout}
                    className="text-dark hover:text-primary"
                    data-testid="button-logout"
                  >
                    <LogOut />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="flex items-center space-x-2 text-dark hover:text-primary"
                  data-testid="button-login"
                >
                  <User className="text-xl" />
                  <span className="hidden md:block text-sm">Mon Compte</span>
                </Button>
              )}

              {/* Mobile Menu Button */}
              <div className="md:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-dark hover:text-primary"
                      data-testid="button-mobile-menu"
                    >
                      <Menu className="text-xl" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right">
                    <div className="flex flex-col space-y-4 mt-6">
                      {navItems.map((item) => (
                        <Link key={item.path} href={item.path}>
                          <span
                            className={`block px-3 py-2 rounded-md text-base font-medium cursor-pointer ${
                              location === item.path
                                ? "text-primary"
                                : "text-dark hover:text-primary"
                            }`}
                          >
                            {item.label}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <CartSidebar open={isCartOpen} onOpenChange={setIsCartOpen} />
      <AuthModal open={isAuthModalOpen} onOpenChange={setIsAuthModalOpen} />
    </>
  );
}
