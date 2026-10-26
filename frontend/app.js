
const API_URL = "/api/products";

const productsContainer = document.getElementById("products-container");
const statusMessage = document.getElementById("status");
const refreshButton = document.getElementById("refresh-btn");

async function loadProducts() {
    statusMessage.textContent = "Loading products...";
    refreshButton.disabled = true;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();

        productsContainer.replaceChildren();

        if (data.products.length === 0) {
            statusMessage.textContent = "No products found.";
            return;
        }

        data.products.forEach((product) => {
            const card = document.createElement("article");
            card.className = "product-card";

            const name = document.createElement("h3");
            name.textContent = product.name;

            const id = document.createElement("p");
            id.className = "product-id";
            id.textContent = `Product ID: ${product.id}`;

            const price = document.createElement("p");
            price.className = "product-price";
            price.textContent = `₹${Number(product.price).toLocaleString("en-IN")}`;

            card.append(name, id, price);
            productsContainer.appendChild(card);
        });

        statusMessage.textContent =
            `${data.products.length} product(s) loaded successfully.`;

    } catch (error) {
        productsContainer.replaceChildren();
        statusMessage.textContent =
            "Unable to load products. Check the API connection and try again.";

        console.error("Error loading products:", error);

    } finally {
        refreshButton.disabled = false;
    }
}

refreshButton.addEventListener("click", loadProducts);

// Load products automatically when the page opens.
loadProducts();

