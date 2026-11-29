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

function adicionarCarrinho(idProduto) {
  carrinho.push(produtos[idProduto]);
  atualizarCarrinho();
  abrirCarrinho();
  mostrarEtapa('carrinho');
}

function removerItem(indice) {
  carrinho.splice(indice, 1);
  atualizarCarrinho();
}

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

function abrirCarrinho(){
  document.getElementById("cartOverlay").style.display = "block";
  document.getElementById("cartPanel").classList.add("aberto");
}

function fecharCarrinho(){
  document.getElementById("cartOverlay").style.display = "none";
  document.getElementById("cartPanel").classList.remove("aberto");
}

function mostrarEtapa(etapa){
  document.getElementById('etapaCarrinho').style.display = 'none';
  document.getElementById('etapaCheckout').style.display = 'none';
  document.getElementById('etapaPix').style.display = 'none';

  if(etapa === 'carrinho'){
    document.getElementById('etapaCarrinho').style.display = 'block';
    document.getElementById('tituloCarrinho').innerText = "🛒 Meu carrinho";
  }else if(etapa === 'checkout'){
    document.getElementById('etapaCheckout').style.display = 'block';
    document.getElementById('tituloCarrinho').innerText = "📝 Finalizar compra";
  }else if(etapa === 'pix'){
    document.getElementById('etapaPix').style.display = 'block';
    document.getElementById('tituloCarrinho').innerText = "💳 Pagamento PIX";
  }
}

function irCheckout(){
  if(carrinho.length === 0){
    alert("Adicione algum produto primeiro!");
    return;
  }
  mostrarEtapa('checkout');
}

function voltarParaCarrinho(){
  mostrarEtapa('carrinho');
}

function voltarParaCheckout(){
  mostrarEtapa('checkout');
}

document.getElementById("checkoutForm").addEventListener("submit", function(e){
  e.preventDefault();
  mostrarEtapa('pix');
});

function copiarPix(){
  const codigoPix = document.getElementById("pixCode");
  codigoPix.select();
  navigator.clipboard.writeText(codigoPix.value);
  alert("✅ Código PIX copiado com sucesso!");
}

function marcarAguardando(){
  alert("✅ Pedido enviado! Aguarde a nossa confirmação do pagamento!");
  carrinho = [];
  atualizarCarrinho();
  fecharCarrinho();
}

document.addEventListener("DOMContentLoaded", () => {
  atualizarCarrinho();
});
