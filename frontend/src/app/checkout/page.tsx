"use client";

import { useState } from "react";
import { useCart } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";
import Link from "next/link";

export default function CheckoutPage() {
  const { cart, totalPrice, checkout } = useCart();
  const { user } = useAuth();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: "",
    address: "",
    city: "",
    postalCode: "",
    country: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setShippingAddress({ ...shippingAddress, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await checkout(shippingAddress, paymentMethod);
      if (result.success) {
        setOrderSuccess(true);
      } else {
        setError(result.message || "An unknown error occurred.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to place order.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-20">
        <p className="mb-4">Please log in to proceed to checkout.</p>
        <Link href="/login" className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700">
          Login
        </Link>
      </div>
    );
  }

  if (orderSuccess) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold text-green-600 mb-4">✅ Order Done!</h1>
        <p>Successfully completed purchase.</p>
        <Link href="/shop" className="mt-6 inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
          Continue Shopping
        </Link>
      </div>
    );
  }
  
  if (cart.length === 0 && !orderSuccess) {
    return (
        <div className="text-center py-20">
            <p>Your cart is empty. Add some products before checking out.</p>
            <Link href="/shop" className="mt-6 inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                Go Shopping
            </Link>
        </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <h1 className="text-3xl font-bold mb-8 text-center">Checkout</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold mb-4">Shipping Address</h2>
          <div className="grid grid-cols-1 gap-4">
            <input type="text" name="fullName" placeholder="Full Name" onChange={handleInputChange} required className="p-3 border rounded-lg" />
            <input type="text" name="address" placeholder="Address" onChange={handleInputChange} required className="p-3 border rounded-lg" />
            <input type="text" name="city" placeholder="City" onChange={handleInputChange} required className="p-3 border rounded-lg" />
            <input type="text" name="postalCode" placeholder="Postal Code" onChange={handleInputChange} required className="p-3 border rounded-lg" />
            <input type="text" name="country" placeholder="Country" onChange={handleInputChange} required className="p-3 border rounded-lg" />
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
          <div className="space-y-2">
            <label className="flex items-center p-3 border rounded-lg">
              <input type="radio" name="paymentMethod" value="Cash on Delivery" checked={paymentMethod === "Cash on Delivery"} onChange={(e) => setPaymentMethod(e.target.value)} className="mr-3" />
              Cash on Delivery
            </label>
            <label className="flex items-center p-3 border rounded-lg">
              <input type="radio" name="paymentMethod" value="Bkash" checked={paymentMethod === "Bkash"} onChange={(e) => setPaymentMethod(e.target.value)} className="mr-3" />
              Bkash 
            </label>
          </div>
        </div>

        <div className="text-right border-t pt-6 mt-6">
          <h2 className="text-2xl font-bold mb-4">Total: ${totalPrice.toFixed(2)}</h2>
          {error && <p className="text-red-500 mb-4">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50">
            {loading ? "Placing Order..." : "Place Order"}
          </button>
        </div>
      </form>
    </div>
  );
}