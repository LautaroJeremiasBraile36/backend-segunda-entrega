import express, { json } from "express";
import productsRouter from "./routes/products.route.js";
import CartManager from "./cartManager.js";
import { engine } from "express-handlebars";
import viewsRouter from "./routes/views.route.js";
import http from "http";
import { Server } from "socket.io";
import ProductManager from "./productManager.js";

const app = express();

//declaramos nuestro server de forma explicita para poder configurarlo manualmente
const server = http.createServer(app);

//configuramos nuestro server para que acepte solicitudes de WebSockets
const io = new Server(server);
const productManager = new ProductManager("./src/data/products.json");

//middleware para recibir data json en mis endpoints
app.use(express.json());

//middleware para habilitar poder recibir data de formularios y parsearlo a objeto js
app.use(express.urlencoded({ extended: true }));

//middleware para habilitar carpeta public
app.use(express.static("./public"));

//handlebars config
app.engine(
  "handlebars",
  engine({
    helpers: {
      formatPrice: (price) => {
        return `$${Number(price).toLocaleString("es-AR")}`;
      },
    },
  }),
);
app.set("view engine", "handlebars");
app.set("views", "./src/views");

/////
const cartManager = new CartManager("./src/data/carts.json");

app.use("/api/products", productsRouter);
app.use("/", viewsRouter);

//manejador de rutas no encontradas - 404
app.use((req, res) => {
  res.json({
    message: "Ruta no encontrada",
  });
});

//websockets
io.on("connection", async (socket) => {
  console.log("💚 Nuevo cliente conectado! id: " + socket.id);

  const products = await productManager.getProducts();
  socket.emit("lista de productos", { products });

  socket.on("delete product", async ({ productId }) => {
    await productManager.deleteProductById(productId);

    const products = await productManager.getProducts();
    //emitimos el evento a todos los clientes conectados
    io.emit("lista de productos", { products });
  });
  socket.on("new product", async () => {
    const products = await productManager.getProducts();
    //emitimos el evento a todos los clientes conectados
    io.emit("lista de productos", { products });
  });
  socket.on("update stock", async ({ productId, action }) => {
    switch (action) {
      case "aumentar":
        await productManager.aumentarStock(productId);
        break;

      case "disminuir":
        await productManager.disminuirStock(productId);
        break;

      default:
        break;
    }
   
    const products = await productManager.getProducts();

    io.emit("lista de productos", { products });
  });
  socket.on("disconnect", () => {
    console.log("😡 Se desconecto el cliente con ID: " + socket.id);
  });
});

//PUERTO
server.listen(8080, () => {
  console.log(
    "🚀 Servidor corriendo en el servidor en http://localhost:8080",
  );
});
