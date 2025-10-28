import User from "../models/User.js";
import Product from "../models/Product.js";

// add/update cart item
export const addToCart = async (req, res) => {
  try {
    const userId = req.userId;
    const { productId, quantity = 1 } = req.body;

    if (!productId) return res.status(400).json({ message: "productId required" });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (product.stock < quantity) {
      return res.status(400).json({ message: "Not enough items in stock" });
    }

    const user = await User.findById(userId);
    const idx = user.cart.findIndex((c) => c.product.toString() === productId);

    if (idx > -1) {
      const newQuantity = user.cart[idx].quantity + quantity;
      if (product.stock < newQuantity) {
        return res.status(400).json({ message: `Only ${product.stock} items in stock` });
      }
      user.cart[idx].quantity = newQuantity;
    } else {
      user.cart.push({ product: productId, quantity });
    }

    await user.save();
    const populated = await user.populate({ path: "cart.product", select: "name price images stock" });
    res.json({ cart: populated.cart });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// get cart for logged-in user
export const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate({ path: "cart.product", select: "name price images stock" });
    res.json({ cart: user.cart });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// remove item
export const removeFromCart = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const { productId } = req.params;
    user.cart = user.cart.filter((c) => c.product.toString() !== productId);
    await user.save();
    const populated = await user.populate({ path: "cart.product", select: "name price images stock" });
    res.json({ cart: populated.cart });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
