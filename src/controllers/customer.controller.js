import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db.js";

export const signup = async (req, res) => {
  const { first_name, last_name, email, phone, password } = req.body;
  try {
    const [existing] = await db.query(
      "SELECT * FROM customers WHERE email = ?",
      [email]
    );
    if (existing.length)
      return res.status(400).json({ message: "Customer already exists" });

    const hashed = await bcrypt.hash(password, 10);
    await db.query(
      "INSERT INTO customers (first_name, last_name, email, phone, password) VALUES (?,?,?,?,?)",
      [first_name, last_name, email, phone, hashed]
    );

    res.status(201).json({ message: "Signup successful" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query("SELECT * FROM customers WHERE email = ?", [
      email,
    ]);
    if (!rows.length)
      return res.status(400).json({ message: "Invalid email or password" });

    const valid = await bcrypt.compare(password, rows[0].password);
    if (!valid)
      return res.status(400).json({ message: "Invalid email or password" });

    const token = jwt.sign({ id: rows[0].id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
