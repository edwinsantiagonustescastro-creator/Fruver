const Product = require("../models/Product");

async function listProducts(_request, response) {
  try {
    const products = await Product.findAll({ order: [["id", "DESC"]] });
    response.json(products);
  } catch (error) {
    response.status(500).json({ message: "No fue posible obtener los productos.", error: error.message });
  }
}

async function createProduct(request, response) {
  try {
    const { name, price, description, image } = request.body;
    if (!name || price === undefined || Number(price) <= 0) return response.status(400).json({ message: "Nombre y precio válido son obligatorios." });
    const product = await Product.create({ name: String(name).trim(), price: Number(price), description: description || null, image: image || null });
    response.status(201).json(product);
  } catch (error) {
    response.status(500).json({ message: "No fue posible crear el producto.", error: error.message });
  }
}

module.exports = { listProducts, createProduct };
