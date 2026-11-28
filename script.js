let produtoEscolhido = "";
let valorEscolhido = 0;

function selecionarProduto(nomeProduto, valorProduto){
    produtoEscolhido = nomeProduto;
    valorEscolhido = valorProduto;
    document.getElementById("campoProduto").value = produtoEscolhido;
    document.getElementById("campoValor").value = "R$ " + valorEscolhido + ",00";
    document.getElementById("areaPedido").classList.remove("oculto");
    document.getElementById("areaPix").classList.add("oculto");
}

document.getElementById("formPedido").addEventListener("submit", function(){
    setTimeout(function(){
        document.getElementById("textoProduto").innerText = "Produto: " + produtoEscolhido;
        document.getElementById("textoValor").innerText = "Valor: R$ " + valorEscolhido + ",00";
        document.getElementById("areaPix").classList.remove("oculto");
    }, 800);
})

function copiarPix(){
    let textoPix = document.getElementById("codigoPix");
    textoPix.select();
    navigator.clipboard.writeText(textoPix.value);
    alert("Código PIX copiado!");
}
