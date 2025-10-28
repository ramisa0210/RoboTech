"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
}

export default function ShopPage() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/products");
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        setProducts(data.products || []);
        // Initialize quantities
        const initialQuantities = (data.products || []).reduce((acc: any, product: Product) => {
          acc[product._id] = 1;
          return acc;
        }, {});
        setQuantities(initialQuantities);
      } catch (err: any) {
        console.error("Failed to fetch products:", err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleQuantityChange = (productId: string, quantity: number, stock: number) => {
    const newQuantity = Math.max(1, Math.min(quantity, stock));
    setQuantities({ ...quantities, [productId]: newQuantity });
  };

  const handleAddToCart = (product: Product) => {
    if (product.stock === 0) {
      alert(`Sorry, ${product.name} is out of stock.`);
      return;
    }
    const quantity = quantities[product._id] || 1;
    addToCart(product._id, quantity);
    alert(`Added ${quantity} x ${product.name} to cart!`);
  };

  if (loading) return <p className="text-center py-10">Loading products...</p>;
  if (error) return <p className="text-center py-10 text-red-500">{error}</p>;

  return (
    <div className="container mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {(products || []).map((product) => (
        <div
          key={product._id}
          className="border rounded-lg p-4 shadow hover:shadow-lg flex flex-col bg-gray-800 text-white"
        >
          <img
            src={product.images?.[0] ? `http://localhost:5000/public/${product.images[0]}` : '/images/placeholder.png'}
            alt={product.name}
            className="w-full h-48 object-cover rounded mb-4"
          />
          <h2 className="text-lg font-bold">{product.name}</h2>
          <p className="text-gray-400 text-sm mb-2 flex-grow">{product.description}</p>
          <p className="text-purple-400 font-semibold text-xl">${product.price}</p>
          <p className={`text-sm ${product.stock > 0 ? 'text-green-400' : 'text-red-500'}`}>
            Stock: {product.stock}
          </p>
          
          <div className="mt-4 flex items-center gap-4">
            <label htmlFor={`quantity-${product._id}`} className="text-sm">Qty:</label>
            <input
              type="number"
              id={`quantity-${product._id}`}
              value={quantities[product._id] || 1}
              min={1}
              max={product.stock}
              onChange={(e) => handleQuantityChange(product._id, parseInt(e.target.value), product.stock)}
              disabled={product.stock === 0}
              className="w-20 p-1 border rounded-md bg-gray-700 text-white"
            />
          </div>

          <button
            onClick={() => handleAddToCart(product)}
            disabled={product.stock === 0}
            className="mt-4 w-full bg-purple-600 text-white py-2 rounded-md hover:bg-purple-700 transition disabled:bg-gray-500 disabled:cursor-not-allowed"
          >
            {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      ))}
    </div>
  );
}