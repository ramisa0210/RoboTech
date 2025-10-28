"use client";

import { useCart } from "../../contexts/CartContext";

export default function Cart() {
  const { cart, removeFromCart, clearCart } = useCart();

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-2">Cart</h2>
      {cart.length === 0 && <p>No items in cart</p>}
      {cart.map(item => (
        <div key={item.productId} className="flex items-center gap-4 mb-2">
          <img src={`/public/${item.image}`} alt={item.name} className="w-16 h-16 object-cover" />
          <p>{item.name}</p>
          <p>${item.price} x {item.quantity}</p>
          <button onClick={() => removeFromCart(item.productId)} className="text-red-500">Remove</button>
        </div>
      ))}
      {cart.length > 0 && (
        <>
          <p className="font-bold mt-2">Total: ${total}</p>
          <button onClick={clearCart} className="bg-red-500 text-white px-4 py-2 mt-2 rounded">Clear Cart</button>
        </>
      )}
    </div>
  );
}
