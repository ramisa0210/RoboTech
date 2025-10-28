export interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  description: string;
  image: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role?: "admin" | "user";
}

export interface Lesson {
  title: string;
  description: string;
  badge: string;
  videoUrl?: string;
  modelUrl?: string;
}
