"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { useSearch } from "../../contexts/SearchContext";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ShoppingCart, X, Menu, UserPlus } from "lucide-react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  
  const router = useRouter();
  const { user, logout } = useAuth();
  const { cartItemCount } = useCart();

  useEffect(() => {
    // Check if dark mode is preferred
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDarkMode(isDark);
    
    // Apply dark mode class to document
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navLinkClasses = "px-4 py-3 rounded-md text-sm font-medium text-gray-300 hover:text-white transition-all duration-300 hover:bg-gray-800";
  const mobileNavLinkClasses = "block px-4 py-3 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-gray-800";

  return (
    <header className="fixed w-full bg-gray-900/95 backdrop-blur-md z-50 border-b border-gray-800 shadow-lg dark:bg-black/95">
      <div className="container mx-auto flex justify-between items-center px-6 h-20">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg">R</span>
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent tracking-tight">
            RoboTech
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex gap-1 items-center">
                    <Link href="/" className={navLinkClasses}>Home</Link>
        <Link href="/shop" className={navLinkClasses}>Shop</Link>
          <Link href="/learning" className={navLinkClasses}>Learning</Link>
          <Link href="/game-zone" className={navLinkClasses}>GameZone</Link>
          <Link href="/ai-chat" className={navLinkClasses}>AIChatbot</Link>
          <Link href="/kids" className={navLinkClasses}>Kids Hub</Link>
        </nav>

        <div className="flex items-center gap-5">
          

          {/* Cart */}
          <Link href="/cart" className="relative text-gray-400 hover:text-white p-2 transition-colors">
            <ShoppingCart size={20} className="hover:scale-110 transition-transform" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center shadow-md">
                {cartItemCount}
              </span>
            )}
          </Link>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <span className="text-sm font-medium text-gray-300">{user.name}</span>
                <button 
                  onClick={logout} 
                  className="px-4 py-2 text-sm border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors hover:border-gray-500"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link 
                  href="/login" 
                  className="px-4 py-2 text-sm border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors hover:border-gray-500"
                >
                  Login
                </Link>
                <Link 
                  href="/signup" 
                  className="px-4 py-2 text-sm bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300 shadow-md flex items-center gap-2"
                >
                  <UserPlus size={16} />
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMenuOpen(!menuOpen)} 
            className="md:hidden text-gray-400 hover:text-white p-2 transition-colors"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-gray-900 border-t border-gray-800 dark:bg-black"
          >
            {/* Mobile Search */}
            <div className="p-4 border-b border-gray-800">
              <form onSubmit={handleSearchSubmit} className="flex items-center">
                <div className="flex items-center bg-gray-800 rounded-lg px-3 py-2 flex-1 border border-gray-700">
                  <Search size={16} className="text-gray-400 mr-2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search..."
                    className="bg-transparent border-none outline-none flex-1 text-white placeholder-gray-400"
                  />
                </div>
              </form>
            </div>

            {/* Mobile Navigation */}
            <nav className="p-4 space-y-1">
              <Link href="/" className={mobileNavLinkClasses} onClick={() => setMenuOpen(false)}>Home</Link>
              <Link href="/shop" className={mobileNavLinkClasses} onClick={() => setMenuOpen(false)}>Shop</Link>
              <Link href="/learning" className={mobileNavLinkClasses} onClick={() => setMenuOpen(false)}>Learning</Link>
              <Link href="/game-zone" className={mobileNavLinkClasses} onClick={() => setMenuOpen(false)}>GameZone</Link>
              <Link href="/ai-chat" className={mobileNavLinkClasses} onClick={() => setMenuOpen(false)}>AIChatbot</Link>
              <Link href="/kids" className={mobileNavLinkClasses} onClick={() => setMenuOpen(false)}>Kids Hub</Link>
              
              <div className="border-t border-gray-800 pt-4 mt-4 space-y-1">
                {user ? (
                  <>
                    <div className="px-4 py-3 text-purple-400 font-medium">{user.name}</div>
                    <button 
                      onClick={() => { logout(); setMenuOpen(false); }} 
                      className={`${mobileNavLinkClasses} text-left w-full`}
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link 
                      href="/login" 
                      className={mobileNavLinkClasses}
                      onClick={() => setMenuOpen(false)}
                    >
                      Login
                    </Link>
                    <Link 
                      href="/signup" 
                      className={`${mobileNavLinkClasses} bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700`}
                      onClick={() => setMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}