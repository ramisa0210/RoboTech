"use client";

import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { validateEmail } from "../../utils/validators";

export default function RegisterForm() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) return setError("Invalid email");

    try {
      await register({ name, email, password });
    } catch (err: any) {
      setError(err.message || "Registration failed");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto p-6 bg-gray-800 rounded-lg flex flex-col gap-4">
      <h2 className="text-2xl font-orbitron text-center">Register</h2>
      {error && <p className="text-red-500">{error}</p>}
      <input
        type="text"
        placeholder="Full Name"
        value={name}
        onChange={e => setName(e.target.value)}
        className="p-3 rounded-lg bg-gray-700 border border-gray-600 focus:outline-none focus:border-brand"
        required
      />
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        className="p-3 rounded-lg bg-gray-700 border border-gray-600 focus:outline-none focus:border-brand"
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        className="p-3 rounded-lg bg-gray-700 border border-gray-600 focus:outline-none focus:border-brand"
        required
      />
      <button type="submit" className="btn-brand px-6 py-3 rounded-lg font-bold mt-2">
        Register
      </button>
    </form>
  );
}
