"use client";

import { AuthProvider } from "../contexts/AuthContext";
import { CartProvider } from "../contexts/CartContext";
import { GameProvider } from "../contexts/GameContext";
import { SearchProvider } from "../contexts/SearchContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <SearchProvider>
        <CartProvider>
          <GameProvider>{children}</GameProvider>
        </CartProvider>
      </SearchProvider>
    </AuthProvider>
  );
}
