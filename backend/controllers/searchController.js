import Product from '../models/Product.js';
import Course from '../models/Course.js';

export const globalSearch = async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const regex = new RegExp(query, 'i'); // i for case-insensitive

    const [products, courses] = await Promise.all([
      Product.find({ $or: [{ name: regex }, { description: regex }] }).limit(10),
      Course.find({ $or: [{ title: regex }, { description: regex }] }).limit(10)
    ]);

    res.json({ products, courses });

  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ message: 'Server error during search' });
  }
};