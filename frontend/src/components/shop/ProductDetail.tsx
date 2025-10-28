"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { API } from "../../lib/api";
import { useCart } from "../../contexts/CartContext";

export default function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState<any>(null);
  const { addToCart } = useCart();

  useEffect(() => {
    API.get(`/products/${slug}`).then(res => setProduct(res.data));
  }, [slug]);

  if (!product) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <img src={`/public/${product.images[0]}`} alt={product.name} className="w-1/2 mb-4" />
      <h2 className="text-2xl font-bold">{product.name}</h2>
      <p className="mb-2">{product.description}</p>
      <p className="font-bold mb-2">${product.price}</p>
      <button
        onClick={() => addToCart({ productId: product._id, name: product.name, price: product.price, quantity: 1, image: product.images[0] })}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Add to Cart
      </button>
    </div>
  );
}
