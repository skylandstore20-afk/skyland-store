
const API_URL = "/api";
const PIX_KEY = "00020126580014br.gov.bcb.pix01361d0731dc-1185-491f-a150-0f6b5464c1cd5204000053039865802BR5917Joao Pedro Araujo6009Sao Paulo62240520daqr384523334712601063046F8E";
let cart = [];
let paymentInterval = null;

const products = {
  banana: {
    id: "banana",
    name: "BANANA HUB",
    price: 20
  },
  maru: {
    id: "maru",
    name: "MARU HUB",
    price: 15
  }
};

const money = value =>
  Number(value).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

const $ = id => document.getElementById(id);

function setModal(id, open) {
  $(id)?.classList.toggle("active", open);

  const anyOpen = document.querySelector(".modal.active");

  document.body.classList.toggle(
    "modal-open",
    !!anyOpen
  );
}

// CARRINHO

function openCart() {
  $("cartDrawer")?.classList.add("active");
  $("cartOverlay")?.classList.add("active");
}

function closeCart() {
  $("cartDrawer")?.classList.remove("active");
  $("cartOverlay")?.classList.remove("active");
}

function addToCart(id) {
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
  openCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  renderCart();
}

function renderCart() {
  const container = $("cartItems");
  const count = $("cartCount");
  const totalElement = $("cartTotal");

  if (!container || !count || !totalElement) return;

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  count.textContent = totalItems;
  totalElement.textContent = money(total);

  if (cart.length === 0) {
    container.innerHTML = `
      <p class="empty-cart">
        Seu carrinho está vazio. Escolha um produto para começar!
      </p>
    `;
    return;
  }

  container.innerHTML = "";

  cart.forEach(item => {
    const card = document.createElement("div");
    card.className = "cart-item";

    const info = document.createElement("div");

    const name = document.createElement("h4");
    name.textContent = item.name;

    const description = document.createElement("p");
    description.textContent =
      `${item.quantity} × ${money(item.price)}`;

    info.append(name, description);

    const remove = document.createElement("button");
    remove.className = "remove-item";
    remove.type = "button";
    remove.textContent = "Remover";

    remove.addEventListener("click", () => {
      removeFromCart(item.id);
    });

    card.append(info, remove);
    container.appendChild(card);
  });
}

// CHECKOUT

function openCheckout() {
  if (cart.length === 0) {
    alert("Adicione um produto ao carrinho primeiro.");
    return;
  }

  closeCart();
  setModal("checkoutModal", true);
}

function closeCheckout() {
  setModal("checkoutModal", false);
}

// PAGAMENTO

function closePayment() {
  setModal("paymentModal", false);

  if (paymentInterval) {
    clearInterval(paymentInterval);
    paymentInterval = null;
  }
}

async function createPayment(event) {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Seu carrinho está vazio.");
    return;
  }

  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');

  const name = $("name").value.trim();
  const email = $("email").value.trim();
  const discord = $("discord").value.trim();

  if (!name || !email || !discord) {
    alert("Preencha todos os campos.");
    return;
  }

  button.disabled = true;
  button.textContent = "Gerando PIX...";

  try {
    const response = await fetch(`${API_URL}/create-payment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        customer: {
          name,
          email,
          discord
        },
        items: cart.map(item => ({
          id: item.id,
          quantity: item.quantity
        }))
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Não foi possível gerar o pagamento."
      );
    }

    if (
      !data.orderId ||
      !data.statusToken ||
      !data.pixCopyPaste
    ) {
      throw new Error("Resposta incompleta do servidor.");
    }

    closeCheckout();

    $("paymentDescription").textContent =
      `Pedido ${data.orderId}`;

    const status = $("paymentStatus");

    status.textContent = "Aguardando confirmação do pagamento...";
    status.classList.remove("paid");

    $("pixCode").value = data.pixCopyPaste;

    const qr = $("pixQr");

    if (data.qrCodeBase64) {
      qr.src = `data:image/png;base64,${data.qrCodeBase64}`;
      qr.hidden = false;
    } else {
      qr.hidden = true;
    }

    // Remove entrega anterior
    $("deliveryResult")?.remove();

    setModal("paymentModal", true);

    // Salva o token para consultar o pedido
    localStorage.setItem(
      "skyland_order_token",
      data.statusToken
    );

    cart = [];
    renderCart();

    startPaymentCheck(data.statusToken);

  } catch (error) {
    console.error(error);
    alert(error.message || "Erro ao gerar PIX.");
  } finally {
    button.disabled = false;
    button.textContent = "Gerar PIX →";
  }
}

// COPIAR PIX

async function copyPixCode() {
  const pixCode = $("pixCode");

  if (!pixCode?.value) {
    alert("O código PIX ainda não está disponível.");
    return;
  }

  try {
    await navigator.clipboard.writeText(pixCode.value);
    alert("Código PIX copiado!");
  } catch {
    pixCode.select();
    const copied = document.execCommand("copy");

    alert(
      copied
        ? "Código PIX copiado!"
        : "Não foi possível copiar. Selecione e copie manualmente."
    );
  }
}

// CONSULTAR PAGAMENTO

function startPaymentCheck(token) {
  if (paymentInterval) {
    clearInterval(paymentInterval);
  }

  checkPayment(token);

  paymentInterval = setInterval(() => {
    checkPayment(token);
  }, 5000);
}

async function checkPayment(token) {
  try {
    const response = await fetch(
      `${API_URL}/order-status?token=${encodeURIComponent(token)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Erro ao consultar pedido.");
    }

    const status = $("paymentStatus");

    if (!status) return;

    if (data.status === "paid") {
      status.textContent = "✓ Pagamento confirmado!";
      status.classList.add("paid");

      if (paymentInterval) {
        clearInterval(paymentInterval);
        paymentInterval = null;
      }

      showDelivery(data.codes || []);

    } else if (data.status === "pending") {
      status.textContent = "Aguardando confirmação do PIX...";
      status.classList.remove("paid");

    } else {
      status.textContent = "Status do pedido: " + data.status;
    }

  } catch (error) {
    console.error("Erro ao consultar pagamento:", error);
  }
}

// ENTREGA

function showDelivery(codes) {
  $("deliveryResult")?.remove();

  const description = $("paymentDescription");

  if (!description) return;

  const delivery = document.createElement("div");
  delivery.id = "deliveryResult";
  delivery.style.marginTop = "20px";
  delivery.style.padding = "16px";
  delivery.style.borderRadius = "12px";
  delivery.style.background = "#171f32";

  const title = document.createElement("h3");
  title.textContent = "Sua entrega";
  title.style.marginBottom = "12px";

  delivery.appendChild(title);

  if (!Array.isArray(codes) || codes.length === 0) {
    const message = document.createElement("p");
    message.textContent =
      "Pagamento confirmado! Sua entrega está sendo processada.";
    delivery.appendChild(message);
  } else {
    codes.forEach(code => {
      const line = document.createElement("p");
      line.textContent = code;
      line.style.marginBottom = "10px";
      line.style.overflowWrap = "anywhere";
      delivery.appendChild(line);
    });
  }

  description.insertAdjacentElement("afterend", delivery);
}

// INICIALIZAÇÃO

function setupStore() {
  renderCart();

  $("cartButton")?.addEventListener("click", openCart);
  $("closeCart")?.addEventListener("click", closeCart);
  $("cartOverlay")?.addEventListener("click", closeCart);

  $("checkoutButton")?.addEventListener("click", openCheckout);
  $("closeCheckout")?.addEventListener("click", closeCheckout);
  $("closePayment")?.addEventListener("click", closePayment);

  $("checkoutForm")?.addEventListener(
    "submit",
    createPayment
  );

  $("copyPixButton")?.addEventListener(
    "click",
    copyPixCode
  );

  document.querySelectorAll("[data-add-to-cart]").forEach(button => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.addToCart);
    });
  });

  // Fechar com ESC
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeCart();
      closeCheckout();
      closePayment();
    }
  });
}

document.addEventListener("DOMContentLoaded", setupStore);
