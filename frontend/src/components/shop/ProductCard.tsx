"use client";

import { useCart } from "../../contexts/CartContext";

interface Product {
  _id: string;
  name: string;
  price: number;
  images: string[];
}

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();

  return (
    <div className="border p-4 rounded-lg text-center">
      <img
        src={`/${product.images[0]}`} // ✅ Correct path
        alt={product.name}
        className="w-full h-48 object-cover mb-2"
      />
      <h3 className="font-bold">{product.name}</h3>
      <p className="text-gray-600">${product.price}</p>
      <button
        onClick={() => addToCart(product)}
        className="mt-2 px-4 py-2 bg-blue-600 text-white rounded"
      >
        Add to Cart
      </button>
    </div>
  );
}
