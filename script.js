
const API_URL = "/api";

let cart = [];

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
  value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

function getElement(id) {
  return document.getElementById(id);
}

function openCart() {
  getElement("cartDrawer")?.classList.add("active");
  getElement("cartOverlay")?.classList.add("active");
}

function closeCart() {
  getElement("cartDrawer")?.classList.remove("active");
  getElement("cartOverlay")?.classList.remove("active");
}

function addToCart(productId) {
  const product = products[productId];

  if (!product) return;

  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  renderCart();
  openCart();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  renderCart();
}

function renderCart() {
  const container = getElement("cartItems");
  const count = getElement("cartCount");
  const totalElement = getElement("cartTotal");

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
    container.innerHTML =
      '<p style="color:#929bb1;font-size:13px">Seu carrinho está vazio.</p>';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <h4>${item.name}</h4>
        <p>${item.quantity} × ${money(item.price)}</p>
      </div>
      <button
        class="remove-item"
        onclick="removeFromCart('${item.id}')"
        type="button"
      >
        Remover
      </button>
    </div>
  `).join("");
}

function openCheckout() {
  if (cart.length === 0) {
    alert("Adicione um produto ao carrinho primeiro.");
    return;
  }

  closeCart();
  getElement("checkoutModal")?.classList.add("active");
}

function closeCheckout() {
  getElement("checkoutModal")?.classList.remove("active");
}

function closePayment() {
  getElement("paymentModal")?.classList.remove("active");
}

async function createPayment(event) {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Seu carrinho está vazio.");
    return;
  }

  const form = event.currentTarget;
  const submitButton = form.querySelector('[type="submit"]');

  const name = getElement("name")?.value.trim();
  const email = getElement("email")?.value.trim();
  const discord = getElement("discord")?.value.trim();

  if (!name || !email || !discord) {
    alert("Preencha todos os campos.");
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Gerando PIX...";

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
      throw new Error(data.error || "Não foi possível gerar o pagamento.");
    }

    if (!data.orderId || !data.statusToken || !data.pixCopyPaste) {
      throw new Error("O servidor não retornou os dados completos do PIX.");
    }

    closeCheckout();

    getElement("paymentDescription").textContent =
      `Pedido ${data.orderId} — Total: ${money(
        cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
      )}`;

    getElement("paymentStatus").textContent =
      "Aguardando confirmação do pagamento...";

    getElement("paymentStatus").classList.remove("paid");

    getElement("pixCode").value = data.pixCopyPaste;

    const qr = getElement("pixQr");

    if (qr && data.qrCodeBase64) {
      qr.src = `data:image/png;base64,${data.qrCodeBase64}`;
      qr.style.display = "block";
    } else if (qr) {
      qr.style.display = "none";
    }

    getElement("paymentModal")?.classList.add("active");

    localStorage.setItem("skyland_order_token", data.statusToken);

    cart = [];
    renderCart();

    startPaymentCheck(data.statusToken);

  } catch (error) {
    alert(error.message || "Erro ao iniciar pagamento.");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Gerar PIX";
  }
}

async function copyPixCode() {
  const pixCode = getElement("pixCode");

  if (!pixCode?.value) {
    alert("Código PIX ainda não disponível.");
    return;
  }

  try {
    await navigator.clipboard.writeText(pixCode.value);
    alert("Código PIX copiado!");
  } catch {
    pixCode.select();
    document.execCommand("copy");
    alert("Código PIX copiado!");
  }
}

let paymentInterval = null;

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

    const status = getElement("paymentStatus");

    if (!status) return;

    if (data.status === "paid") {
      status.textContent = "Pagamento confirmado!";

      status.classList.add("paid");

      if (paymentInterval) {
        clearInterval(paymentInterval);
        paymentInterval = null;
      }

      showDelivery(data.codes || []);
    } else if (data.status === "pending") {
      status.textContent = "Aguardando confirmação do pagamento...";
    } else {
      status.textContent = "Status do pedido: " + data.status;
    }

  } catch (error) {
    console.error("Erro ao consultar pagamento:", error);
  }
}

function showDelivery(codes) {
  const description = getElement("paymentDescription");

  if (!description) return;

  if (!Array.isArray(codes) || codes.length === 0) {
    description.textContent =
      "Pagamento confirmado. A entrega ainda está sendo processada. Consulte novamente em instantes.";
    return;
  }

  const delivery = document.createElement("div");
  delivery.style.marginTop = "18px";
  delivery.style.padding = "15px";
  delivery.style.borderRadius = "12px";
  delivery.style.background = "#171f32";

  const title = document.createElement("h3");
  title.textContent = "Sua entrega";
  title.style.marginBottom = "12px";

  delivery.appendChild(title);

  codes.forEach(code => {
    const line = document.createElement("p");
    line.textContent = code;
    line.style.marginBottom = "10px";
    line.style.overflowWrap = "anywhere";
    delivery.appendChild(line);
  });

  description.parentElement.appendChild(delivery);
}

function setupStore() {
  renderCart();

  getElement("checkoutForm")?.addEventListener(
    "submit",
    createPayment
  );

  getElement("copyPixButton")?.addEventListener(
    "click",
    copyPixCode
  );

  getElement("cartButton")?.addEventListener(
    "click",
    openCart
  );

  getElement("closeCart")?.addEventListener(
    "click",
    closeCart
  );

  getElement("cartOverlay")?.addEventListener(
    "click",
    closeCart
  );

  getElement("checkoutButton")?.addEventListener(
    "click",
    openCheckout
  );

  getElement("closeCheckout")?.addEventListener(
    "click",
    closeCheckout
  );

  getElement("closePayment")?.addEventListener(
    "click",
    closePayment
  );

  document.querySelectorAll("[data-add-to-cart]").forEach(button => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.addToCart);
    });
  });
}

document.addEventListener("DOMContentLoaded", setupStore);
          
