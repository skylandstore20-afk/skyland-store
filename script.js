let carrinho = [];
const produtos = {
  banana: {
    id: "banana",
    nome: "BANANA CAT HUB",
    preco: 20
  },
  maru: {
    id: "maru",
    nome: "MARU HUB",
    preco: 15
  }
};

// FUNÇÃO ADICIONAR AO CARRINHO
function adicionarCarrinho(idProduto) {
  carrinho.push(produtos[idProduto]);
  atualizarCarrinho();
  abrirCarrinho();
}

// FUNÇÃO REMOVER ITEM DO CARRINHO
function removerItem(indice) {
  carrinho.splice(indice, 1);
  atualizarCarrinho();
}

// ATUALIZAR CARRINHO COMPLETO (AGORA TEM BOTÃO DE REMOVER!)
function atualizarCarrinho() {
  let textoItens = "";
  let valorTotal = 0;

  carrinho.forEach((item, indice) => {
    textoItens += `
    <div style="background:#19223b; padding:12px; border-radius:10px; margin:8px 0;">
      <p>${item.nome} - R$ ${item.preco.toFixed(2).replace(".",",")}</p>
      <button onclick="removerItem(${indice})" style="background:#e74c3c; border:none; color:white; padding:6px 10px; border-radius:6px; margin-top:5px;">🗑️ Remover</button>
    </div>
    `;
    valorTotal = valorTotal + item.preco;
  });

  if(carrinho.length === 0){
    textoItens = "<p>Seu carrinho está vazio. 🥺</p>";
  }

  document.getElementById("cartItems").innerHTML = textoItens;
  document.getElementById("cartTotal").innerText = `R$ ${valorTotal.toFixed(2).replace(".",",")}`;
  document.getElementById("cartCount").innerText = carrinho.length;
}

// ABRIR CARRINHO
function abrirCarrinho(){
  document.getElementById("cartOverlay").style.display = "block";
  document.getElementById("cartPanel").style.transform = "translateX(0)";
}

// FECHAR CARRINHO
function fecharCarrinho(){
  document.getElementById("cartOverlay").style.display = "none";
  document.getElementById("cartPanel").style.transform = "translateX(105%)";
}

// IR PARA CHECKOUT (ESSE ERA O QUE ESTAVA QUEBRADO!)
function irCheckout(){
  if(carrinho.length === 0){
    alert("Adicione algum produto primeiro!");
    return;
  }
  fecharCarrinho();
  document.getElementById("checkout").style.display = "flex";
}

// FECHAR CHECKOUT
function fecharCheckout(){
  document.getElementById("checkout").style.display = "none";
}

// FECHAR PAGAMENTO
function fecharPagamento(){
  document.getElementById("payment").style.display = "none";
}

// FORMULÁRIO DE CHECKOUT
document.getElementById("checkoutForm").addEventListener("submit", function(e){
  e.preventDefault();
  fecharCheckout();
  document.getElementById("payment").style.display = "flex";
});

// COPIAR O CÓDIGO PIX
function copiarPix(){
  const codigoPix = document.getElementById("pixCode");
  codigoPix.select();
  navigator.clipboard.writeText(codigoPix.value);
  alert("✅ Código PIX copiado com sucesso!");
}

// MENSAGEM APÓS CLICAR JÁ FIZ O PAGAMENTO
function marcarAguardando(){
  alert("✅ Pedido enviado! Aguarde a nossa confirmação do pagamento!");
  carrinho = [];
  atualizarCarrinho();
  fecharPagamento();
}

// ANIMAÇÕES DE ROLAGEM
document.addEventListener("DOMContentLoaded", () => {
  const elementos = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    elementos.forEach(elemento => {
      observer.observe(elemento);
    });
  } else {
    elementos.forEach(elemento => {
      elemento.classList.add("visible");
    });
  }
});
