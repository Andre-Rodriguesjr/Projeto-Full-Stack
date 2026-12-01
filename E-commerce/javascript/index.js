const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");

if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("active");
    });
}

// Verifica se o usuário está logado ou não
const userLink = document.getElementById("userLink");
const userName = document.getElementById("userName");
const adminLink = document.getElementById("adminLink");

const user = localStorage.getItem("user");

if (user) {
    const userData = JSON.parse(user);

    if (userLink) userLink.href = "perfil.html";
    if (userName) userName.textContent = userData.username;

    if (userData.role === "ADMIN" && adminLink) {
        adminLink.style.display = "block";
    }
} else {
    if (userLink) userLink.href = "login.html";
    if (userName) userName.textContent = "Entrar";
}

// ======================================
//  LISTAR PRODUTOS
// ======================================

const API_URL = "http://localhost:8080/product"; // ajuste para a rota real do seu controller
const productsList = document.getElementById("productsList");
const filterCategory = document.getElementById("filterCategory");
const pageCategory = document.body.dataset.category ? document.body.dataset.category.trim() : "";

async function carregarProdutosHome() {
    if (!productsList) return;

    try {
        const categoriaSelecionada = filterCategory
            ? filterCategory.value.trim()
            : pageCategory;

        const url = categoriaSelecionada
            ? `${API_URL}/category/${encodeURIComponent(categoriaSelecionada)}`
            : API_URL;

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Erro ao buscar produtos! Status: ${response.status}`);
        }

        const produtos = await response.json();
        productsList.innerHTML = "";

        if (!Array.isArray(produtos) || produtos.length === 0) {
            productsList.textContent = "Nenhum produto encontrado.";
            return;
        }

        produtos.forEach((produto) => {
            const card = document.createElement("div");
            card.classList.add("product-card");

            const imagem = document.createElement("img");
            imagem.src = produto.imageURL || produto.imageUrl || "";
            imagem.alt = produto.name || "Produto";
            imagem.onerror = () => {
                imagem.style.display = "none";
            };

            const nome = document.createElement("h3");
            nome.textContent = produto.name || "Sem nome";

            const descricao = document.createElement("p");
            descricao.textContent = produto.description || "";

            const preco = document.createElement("p");
            preco.classList.add("product-price");
            preco.textContent = Number(produto.price ?? 0).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            });

            const categoria = document.createElement("p");
            const nomeCategoria =
                typeof produto.category === "string"
                    ? produto.category
                    : (produto.category?.name ?? "Sem categoria");
            categoria.textContent = `Categoria: ${nomeCategoria}`;

            const botaoComprar = document.createElement("button");
            botaoComprar.textContent = "Comprar";
            botaoComprar.classList.add("btn-buy");

            botaoComprar.addEventListener("click", () => {
                if (!produto.id) {
                    console.warn("Produto sem ID:", produto);
                    return;
                }
                window.location.href = `produto.html?id=${encodeURIComponent(produto.id)}`;
            });

            card.appendChild(imagem);
            card.appendChild(nome);
            card.appendChild(descricao);
            card.appendChild(preco);
            card.appendChild(categoria);
            card.appendChild(botaoComprar);

            productsList.appendChild(card);
        });
    } catch (error) {
        console.error("Erro ao carregar produtos:", error);
        productsList.textContent = "Não foi possível carregar os produtos.";
    }
}

carregarProdutosHome();