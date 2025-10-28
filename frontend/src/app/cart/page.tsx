"use client";

import { useCart } from "../../contexts/CartContext";
import Link from "next/link";

export default function CartPage() {
  const { cart, removeFromCart, totalPrice } = useCart();

  if (!cart || cart.length === 0) {
    return <p className="text-center py-10">🛒 Your cart is empty.</p>;
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6 text-center">Your Cart</h1>
      <div className="space-y-4">
        {cart.map((item) => (
          <div key={item.product._id} className="flex items-center justify-between border p-4 rounded-lg shadow-sm">
            <div className="flex items-center gap-4">
              <img 
                src={item.product.images?.[0] ? `http://localhost:5000/public/${item.product.images[0]}` : '/images/placeholder.png'}
                alt={item.product.name} 
                className="w-20 h-20 object-cover rounded" 
              />
              <div>
                <h3 className="font-semibold text-lg">{item.product.name}</h3>
                <p className="text-gray-600">Price: ${item.product.price}</p>
                <p className="text-gray-600">Quantity: {item.quantity}</p>
              </div>
            </div>
            <button onClick={() => removeFromCart(item.product._id)} className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600">
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 text-right">
        <h2 className="text-2xl font-bold">Total: ${totalPrice.toFixed(2)}</h2>
        <Link href="/checkout">
          <button className="mt-4 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50">
            Proceed to Checkout
          </button>
        </Link>
      </div>
    </div>
  );
}