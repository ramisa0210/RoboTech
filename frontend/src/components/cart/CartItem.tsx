"use client";

import { useCart } from "../../contexts/CartContext";

interface CartItemProps {
  item: {
    _id: string;
    name: string;
    price: number;
    quantity: number;
    images: string[];
  };
}

export default function CartItem({ item }: CartItemProps) {
  const { removeFromCart } = useCart();

  return (
    <div className="flex justify-between items-center border-b py-2">
      <div className="flex gap-2 items-center">
        <img src={`/public/${item.images[0]}`} className="w-16 h-16 object-cover" />
        <div>
          <p>{item.name}</p>
          <p>${item.price} x {item.quantity}</p>
        </div>
      </div>
      <button onClick={() => removeFromCart(item._id)} className="text-red-500">
        Remove
      </button>
    </div>
  );
}
