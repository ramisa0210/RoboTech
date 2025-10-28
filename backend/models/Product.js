import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: String,
  slug: String,
  description: String,
  price: Number,
  stock: Number,
  images: [String],
}, { timestamps: true });

export default mongoose.model("Product", productSchema);
