import express from "express";
import ProductManager from "../productManager.js";
const viewsRouter = express.Router();
const productManager = new ProductManager("./src/data/products.json");


viewsRouter.get("/", async (req, res) => {
  try {
    const products = await productManager.getProducts();
    res.render("home", { products, title: "Dashboard" });
  } catch (error) {
    res.status(500).render("error");
  }
});

viewsRouter.get("/home/detail/:productId", async (req, res) => {
  try {
    const productId = req.params.productId;

    const product = await productManager.getProductById(productId);

    res.render("product", { product, title: "Detalle del producto" });
  } catch (error) {
    res.status(500).render("error");
  }
});
viewsRouter.get("/addProduct", async (req, res) => {
  try {
    res.render("addProduct");
  } catch (error) {
    res.status(500).render("error");
  }
});

viewsRouter.get("/realtimeproducts", (req, res) => {
  res.render("realTimeProducts");
});

export default viewsRouter;
