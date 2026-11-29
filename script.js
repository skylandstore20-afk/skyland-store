
/* ==============================
   SKYLAND STORE - SCRIPT
============================== */

// COLOQUE SUA CHAVE PIX AQUI
const PIX_KEY = "1d0731dc-1185-491f-a150-0f6b5464c1cd";

const products = {
  banana: {
    id: "banana",
    name: "BANANA CAT HUB",
    price: 20
  },

  maru: {
    id: "maru",
    name: "MARU HUB",
    price: 15
  }
};

let cart = [];
let currentOrder = null;

const $ = id => document.getElementById(id);

const money = value =>
  Number(value).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

/* CARRINHO */

function abrirCarrinho() {
  $("cartPanel").classList.add("active");
  $("cartOverlay").classList.add("active");
}

function fecharCarrinho() {
  $("cartPanel").classList.remove("active");
  $("cartOverlay").classList.remove("active");
}

function adicionarCarrinho(id) {
  const product = products[id];

  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  renderCart();
  abrirCarrinho();
}

function removerCarrinho(id) {
  cart = cart.filter(item => item.id !== id);
  renderCart();
}

function alterarQuantidade(id, amount) {
  const item = cart.find(product => product.id === id);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    removerCarrinho(id);
    return;
  }

  renderCart();
}

function renderCart() {
  const container = $("cartItems");
  const count = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  $("cartCount").textContent = count;
  $("cartTotal").textContent = money(total);

  if (cart.length === 0) {
    container.innerHTML = "<p>Seu carrinho está vazio.</p>";
    return;
  }

  container.innerHTML = "";

  cart.forEach(item => {
    const div = document.createElement("div");

    div.className = "cart-item";

    const name = document.createElement("strong");
    name.textContent = item.name;

    const price = document.createElement("p");
    price.textContent = money(item.price * item.quantity);

    const controls = document.createElement("div");
    controls.className = "cart-controls";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.onclick = () => alterarQuantidade(item.id, -1);

    const quantity = document.createElement("span");
    quantity.textContent = item.quantity;

    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.onclick = () => alterarQuantidade(item.id, 1);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remover";
    remove.onclick = () => removerCarrinho(item.id);

    controls.append(minus, quantity, plus, remove);
    div.append(name, price, controls);

    container.appendChild(div);
  });
}

/* CHECKOUT */

function irCheckout() {
  if (cart.length === 0) {
    alert("Seu carrinho está vazio!");
    return;
  }

  fecharCarrinho();
  $("checkout").classList.add("active");
}

function fecharCheckout() {
  $("checkout").classList.remove("active");
}

/* PAGAMENTO */

function createPayment(event) {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Seu carrinho está vazio!");
    fecharCheckout();
    return;
  }

  if (
    !PIX_KEY ||
    PIX_KEY === "COLOQUE_SUA_CHAVE_PIX_AQUI"
  ) {
    alert("Configure sua chave PIX no script.js primeiro.");
    return;
  }

  const form = $("checkoutForm");

  const name = form.elements.namedItem("name").value.trim();
  const email = form.elements.namedItem("email").value.trim();
  const discord = form.elements.namedItem("discord").value.trim();

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  currentOrder = {
    id: Date.now(),
    name,
    email,
    discord,
    total,
    items: cart.map(item => ({ ...item })),
    status: "Aguardando conferência manual"
  };

  $("paymentDescription").textContent =
    `Olá, ${name}! O valor total da sua compra é ${money(total)}.`;

  $("pixCode").value = PIX_KEY;

  $("paymentStatus").textContent =
    "Aguardando pagamento.";

  fecharCheckout();
  $("payment").classList.add("active");

  cart = [];
  renderCart();
  form.reset();
}

async function copiarPix() {
  const pix = $("pixCode").value;

  if (!pix) {
    alert("Nenhuma chave PIX disponível.");
    return;
  }

  try {
    await navigator.clipboard.writeText(pix);
    alert("Chave PIX copiada!");
  } catch (error) {
    $("pixCode").select();
    const copied = document.execCommand("copy");

    alert(
      copied
        ? "Chave PIX copiada!"
        : "Não foi possível copiar. Selecione e copie manualmente."
    );
  }
}

function marcarAguardando() {
  if (!currentOrder) return;

  currentOrder.status = "Aguardando conferência manual";

  $("paymentStatus").textContent =
    "Pagamento informado. Aguardando conferência manual.";

  alert(
    "Obrigado! Seu pagamento ainda precisa ser conferido manualmente."
  );
}

function fecharPagamento() {
  $("payment").classList.remove("active");
}

/* INICIALIZAÇÃO */

document.addEventListener("DOMContentLoaded", () => {
  renderCart();

  $("checkoutForm").addEventListener(
    "submit",
    createPayment
  );

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      fecharCarrinho();
      fecharCheckout();
      fecharPagamento();
    }
  });
});
  
