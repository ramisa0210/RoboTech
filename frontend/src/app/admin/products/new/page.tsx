"use client";

import { useState } from "react";

export default function AdminAddProductPage() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [description, setDescription] = useState("");
  const [slug, setSlug] = useState("");
  const [image, setImage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("http://localhost:5000/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, price, description, slug, image })
    });
    alert("Product added!");
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Add New Product</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <input type="text" placeholder="Name" className="w-full p-3 rounded bg-gray-700 text-white" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="number" placeholder="Price" className="w-full p-3 rounded bg-gray-700 text-white" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
        <input type="text" placeholder="Slug" className="w-full p-3 rounded bg-gray-700 text-white" value={slug} onChange={(e) => setSlug(e.target.value)} />
        <input type="text" placeholder="Image URL" className="w-full p-3 rounded bg-gray-700 text-white" value={image} onChange={(e) => setImage(e.target.value)} />
        <textarea placeholder="Description" className="w-full p-3 rounded bg-gray-700 text-white" value={description} onChange={(e) => setDescription(e.target.value)} />
        <button type="submit" className="px-6 py-3 bg-brand rounded hover:bg-brand-light text-white">Add Product</button>
      </form>
    </div>
  );
}
