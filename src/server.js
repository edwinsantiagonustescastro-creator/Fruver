require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const sequelize = require("./config/database");
require("./models/Product");

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(cors({ origin: "http://localhost:3000" }));
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(morgan("dev"));
app.use(express.json({ limit: "8mb" }));
app.get("/api/health", (_request, response) => response.json({ status: "ok", project: "Fruver" }));
app.use("/api/products", require("./routes/productRoutes"));
app.use((_request, response) => response.status(404).json({ message: "Ruta no encontrada." }));

async function start() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    app.listen(port, () => console.log(`Fruver backend: http://localhost:${port}`));
  } catch (error) {
    console.error("No se pudo conectar con MySQL:", error.message);
    process.exit(1);
  }
}

start();
