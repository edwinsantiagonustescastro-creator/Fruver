export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export type Product = {
  id: number;
  name: string;
  price: number;
  description: string | null;
  image: string | null;
  createdAt?: string;
  updatedAt?: string;
};
