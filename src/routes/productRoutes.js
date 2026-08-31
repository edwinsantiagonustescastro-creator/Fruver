const router = require("express").Router();
const { listProducts, createProduct } = require("../controllers/productController");

router.get("/", listProducts);
router.post("/", createProduct);

module.exports = router;
