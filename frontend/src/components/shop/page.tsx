"use client"; // ✅ required for hooks

import { useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function ShopPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/login"); // redirect if not logged in
    }
  }, [user]);

  if (!user) return <p>Redirecting to login...</p>;

  return (
    <div>
      <h1>Welcome to RoboTech Shop, {user.name}</h1>
      {/* 3D product shop components go here */}
    </div>
  );
}
