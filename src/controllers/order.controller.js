import { db } from "../db.js";

// 🧾 1️⃣ إنشاء طلب جديد
export const createOrder = async (req, res) => {
  const { customer_id, order_items } = req.body;
  try {
    let totalAmount = 0;
    order_items.forEach((item) => {
      totalAmount += item.quantity * item.unit_price;
    });

    const [orderResult] = await db.query(
      "INSERT INTO orders (customer_id, total_amount) VALUES (?, ?)",
      [customer_id, totalAmount]
    );

    const orderId = orderResult.insertId;

    for (const item of order_items) {
      await db.query(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?,?,?,?)",
        [orderId, item.product_id, item.quantity, item.unit_price]
      );
    }

    res.status(201).json({ message: "Order created successfully", orderId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 💰 2️⃣ متوسط قيمة الطلبات
export const averageOrderValue = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT AVG(total_amount) AS average_order_value FROM orders"
    );
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🚫 3️⃣ العملاء اللي ماعملوش أي طلب
export const customersWithoutOrders = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.id, c.first_name, c.last_name, c.email
      FROM customers c
      LEFT JOIN orders o ON c.id = o.customer_id
      WHERE o.id IS NULL
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🏆 4️⃣ العميل اللي اشترى أكتر عدد منتجات
export const topCustomerByItems = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.id, c.first_name, c.last_name, SUM(oi.quantity) AS total_items
      FROM customers c
      JOIN orders o ON c.id = o.customer_id
      JOIN order_items oi ON o.id = oi.order_id
      GROUP BY c.id
      ORDER BY total_items DESC
      LIMIT 1
    `);
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 💸 5️⃣ أعلى 10 عملاء صرفوا فلوس
export const top10CustomersBySpending = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.id, c.first_name, c.last_name, SUM(o.total_amount) AS total_spent
      FROM customers c
      JOIN orders o ON c.id = o.customer_id
      GROUP BY c.id
      ORDER BY total_spent DESC
      LIMIT 10
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔁 6️⃣ العملاء اللي عندهم 5 طلبات أو أكتر
export const customersWithFiveOrders = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.id, c.first_name, c.last_name, COUNT(o.id) AS order_count
      FROM customers c
      JOIN orders o ON c.id = o.customer_id
      GROUP BY c.id
      HAVING order_count >= 5
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📊 7️⃣ نسبة العملاء اللي طلبوا أكتر من مرة
export const percentageMultipleOrders = async (req, res) => {
  try {
    const [totalCustomers] = await db.query(
      "SELECT COUNT(*) AS total FROM customers"
    );
    const [multiOrderCustomers] = await db.query(`
      SELECT COUNT(DISTINCT customer_id) AS multiple FROM orders GROUP BY customer_id HAVING COUNT(*) > 1
    `);

    const multipleCount = multiOrderCustomers.length;
    const percentage = (multipleCount / totalCustomers[0].total) * 100;

    res.json({ percentage: percentage.toFixed(2) + "%" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🕒 8️⃣ أول عميل عمل طلب
export const earliestOrderCustomer = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.id, c.first_name, c.last_name, o.order_date
      FROM customers c
      JOIN orders o ON c.id = o.customer_id
      ORDER BY o.order_date ASC
      LIMIT 1
    `);
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
