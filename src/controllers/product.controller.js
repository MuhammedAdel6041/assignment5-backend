import { db } from "../db.js";

// 1️⃣ Add Product
export const addProduct = async (req, res) => {
  const { product_name, category, unit_price } = req.body;
  try {
    await db.query(
      "INSERT INTO products (product_name, category, unit_price) VALUES (?,?,?)",
      [product_name, category, unit_price]
    );
    res.status(201).json({ message: "Product added successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2️⃣ Total Revenue by Category
export const totalRevenueByCategory = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.category, SUM(oi.quantity * oi.unit_price) AS total_revenue
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      GROUP BY p.category
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3️⃣ Total Items Sold per Product
export const totalItemsSold = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.product_name, SUM(oi.quantity) AS total_items_sold
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      GROUP BY p.product_name
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
