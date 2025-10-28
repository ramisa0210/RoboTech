import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  products: [
    { product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" }, quantity: { type: Number, default: 1 } },
  ],
  totalPrice: Number,
  isPaid: { type: Boolean, default: false },
  paidAt: Date,
  paymentMethod: { type: String, default: "cod" }, // cod or stripe
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);
