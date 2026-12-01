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
//  LISTAR PRODUTOS DA CATEGORIA
// ======================================

const PRODUCTS_API_URL = "http://localhost:8080/product";
const productsList = document.getElementById("productsList");

function normalizarTexto(texto) {
    return String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function extrairCategoria(produto) {
    if (typeof produto.category === "string") {
        return produto.category;
    }
    return produto.category?.name ?? "";
}

function ehVideoGame(produto) {
    const cat = normalizarTexto(extrairCategoria(produto));
    return  cat === "video games";
}

async function carregarProdutosCategoria() {
    if (!productsList) return;

    try {
        const response = await fetch(PRODUCTS_API_URL);
        if (!response.ok) {
            throw new Error(`Erro ao buscar produtos! Status: ${response.status}`);
        }

        const produtos = await response.json();
        productsList.innerHTML = "";

        if (!Array.isArray(produtos) || produtos.length === 0) {
            productsList.textContent = "Nenhum produto encontrado.";
            return;
        }

        const filtrados = produtos.filter(ehVideoGame);

        if (filtrados.length === 0) {
            const categoriasDisponiveis = [...new Set(produtos.map(extrairCategoria))];
            console.warn("Categorias retornadas pela API:", categoriasDisponiveis);
            productsList.textContent = `Nenhum produto encontrado na categoria "video game". Categorias no banco: ${categoriasDisponiveis.join(", ")}`;
            return;
        }

        filtrados.forEach((produto) => {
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
            const nomeCategoria = extrairCategoria(produto) || "Sem categoria";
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
        console.error("Erro ao carregar produtos da categoria:", error);
        productsList.textContent = "Não foi possível carregar os produtos.";
    }
}

carregarProdutosCategoria();