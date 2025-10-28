import Order from "../models/Order.js";
import User from "../models/User.js";

// Place order
export const createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;
    const user = await User.findById(req.user._id).populate("cart.product");

    if (!user || !user.cart || user.cart.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    // Calculate total price on the backend
    const totalPrice = user.cart.reduce((acc, item) => {
      return acc + item.product.price * item.quantity;
    }, 0);

    const order = await Order.create({
      user: req.user._id,
      products: user.cart.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        price: item.product.price // Store price at time of order
      })),
      totalPrice,
      shippingAddress,
      paymentMethod,
      isPaid: paymentMethod !== "Cash on Delivery",
      paidAt: paymentMethod !== "Cash on Delivery" ? new Date() : null,
    });

    // Clear user's cart
    user.cart = [];
    await user.save();

    res.status(201).json({ success: true, message: "Order created successfully", order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Get orders of logged-in user
export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate("products.product");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
