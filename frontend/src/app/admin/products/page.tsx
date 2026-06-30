"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

interface Product {
  _id: string;
  name: string;
  price: number;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then((res) => res.json())
      .then((data) => setProducts(data));
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">All Products</h1>
      <div className="space-y-4">
        {products.map((p) => (
          <div key={p._id} className="flex justify-between bg-gray-800 text-white p-4 rounded">
            <p>{p.name}</p>
            <p>${p.price}</p>
          </div>
        ))}
      </div>
      <Link href="/admin/products/new" className="mt-4 inline-block px-4 py-2 bg-brand rounded hover:bg-brand-light text-white">
        Add Product
      </Link>
    </div>
  );
}
