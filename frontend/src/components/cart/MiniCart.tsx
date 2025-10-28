"use client";

import { useCart } from "../../contexts/CartContext";
import CartItem from "./CartItem";
import Link from "next/link";

export default function MiniCart() {
  const { cartItems } = useCart();

  return (
    <div className="fixed top-20 right-5 w-80 bg-gray-900 shadow-lg rounded-lg p-4 z-50">
      <h3 className="text-xl font-bold mb-4">Your Cart</h3>
      {cartItems.length === 0 ? (
        <p>Cart is empty</p>
      ) : (
        <>
          {cartItems.map(item => <CartItem key={item._id} product={item} />)}
          <Link href="/checkout" className="btn-brand mt-4 w-full text-center py-2 rounded-lg">
            Checkout
          </Link>
        </>
      )}
    </div>
  );
}
