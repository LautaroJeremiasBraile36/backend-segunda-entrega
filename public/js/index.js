//iniciamos la conexion desde nuestro cliente
const socket = io();

const deleteProduct = (productId) => {
  socket.emit("delete product", { productId });
};
const updateStock = (productId, action) => {
  socket.emit("update stock", {
    productId,
    action,
  });
};

socket.on("lista de productos", ({ products }) => {
  //tengo que insertar los productos en el HTML
  //capturo el contenedor de los productos con el DOM
  const productsList = document.getElementById("products-list");
  productsList.innerHTML = "";

  //iteramos nuestro array de productos para insertar las cards 1 a 1
  products.forEach((product) => {
    let card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = card.innerHTML = `
<h3>${product.title}</h3>

<img src=${product.thumbnail}>

<p>${product.description}</p>

<p>Precio: $${product.price}</p>

<p>
Stock:
<strong>${product.stock}</strong>
</p>

<div class="stock-controls">

<button onclick="updateStock('${product.id}','aumentar')">
+
</button>

<button onclick="updateStock('${product.id}','disminuir')">
-
</button>

<button onclick="deleteProduct('${product.id}')">
🗑 eliminar
</button>

</div>
`;
    //insertamos cada card dentro del contendor de productos
    productsList.appendChild(card);
  });
});

//formulario

const productForm = document.getElementById("product-form");
productForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(productForm);
  const response = await fetch("api/products", {
    method: "POST",
    body: formData,
  });

  if (response.ok) {
    productForm.reset();
    socket.emit("new product");
  }
});
