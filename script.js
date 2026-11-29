let produtoEscolhido = "";
let valorEscolhido = 0;

function selecionarProduto(nomeProduto, valorProduto){
    produtoEscolhido = nomeProduto;
    valorEscolhido = valorProduto;
    document.getElementById("campoProduto").value = produtoEscolhido;
    document.getElementById("campoValor").value = valorEscolhido;
    document.getElementById("areaPedido").classList.remove("oculto");
    document.getElementById("areaPix").classList.add("oculto");
}

async function enviarFormulario(event){
    event.preventDefault();
    const formulario = document.getElementById("formPedido");
    const dadosForm = new FormData(formulario);

    await fetch("https://formspree.io/f/xljbkwoz",{
        method:"POST",
        body: dadosForm,
        headers:{
            'Accept': 'application/json'
        }
    })
    .then(resposta => {
        if(resposta.ok){
            setTimeout(function(){
                document.getElementById("textoProduto").innerText = "Produto: " + produtoEscolhido;
                document.getElementById("textoValor").innerText = "Valor: R$ " + valorEscolhido + ",00";
                document.getElementById("areaPedido").classList.add("oculto");
                document.getElementById("areaPix").classList.remove("oculto");
            },700);
        }else{
            alert("❌ Houve um erro ao enviar o pedido, tente novamente!");
        }
    })
    .catch(erro => {
        alert("❌ Falha na conexão, verifique a internet e tente novamente!");
    })
}

function copiarPix(){
    let textoPix = document.getElementById("codigoPix");
    textoPix.select();
    navigator.clipboard.writeText(textoPix.value);
    alert("✅ Código PIX copiado!");
}
