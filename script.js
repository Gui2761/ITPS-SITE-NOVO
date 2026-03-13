// --- B. INTEGRAÇÃO COMPRAS.GOV.BR VIA BACKEND PRÓPRIO ---

// Endereço do seu novo backend (Mude para o IP do servidor quando for implantar no ITPS)
const MEU_BACKEND_URL = "http://localhost:8000";

// Ferramenta 1: CATMAT (Materiais)
async function buscarMaterial() {
    const termo = document.getElementById('catmat-input').value.trim();
    const lista = document.getElementById('catmat-results');
    
    if(!termo) return;
    lista.innerHTML = "<li><i>Buscando material no servidor interno...</i></li>";

    try {
        // Agora chamamos a NOSSA API, não a do governo diretamente
        const response = await fetch(`${MEU_BACKEND_URL}/api/materiais?termo=${encodeURIComponent(termo)}`);
        const data = await response.json();

        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = "";
            data.resultado.forEach(item => {
                lista.innerHTML += `
                    <li class="result-item">
                        <strong>Cód PDM:</strong> ${item.codigoPdm} - <strong>Cód Item:</strong> ${item.codigoItem}<br>
                        <span>${item.descricaoItem}</span>
                    </li>`;
            });
        } else {
            lista.innerHTML = "<li>Nenhum material encontrado com este nome.</li>";
        }
    } catch (error) {
        console.error("Erro no Backend CATMAT:", error);
        lista.innerHTML = `<li style='color:red;'>O servidor backend está offline.</li>`;
    }
}

// Ferramenta 2: Últimas Contratações Lei 14.133
async function carregarLicitacoesPNCP() {
    const lista = document.getElementById('licitacoes-results');
    try {
        let hoje = new Date();
        let dataFim = hoje.toISOString().split('T')[0];
        hoje.setMonth(hoje.getMonth() - 6); 
        let dataInicio = hoje.toISOString().split('T')[0];
        
        // Chamando a NOSSA API
        const response = await fetch(`${MEU_BACKEND_URL}/api/licitacoes?data_inicio=${dataInicio}&data_fim=${dataFim}`);
        const data = await response.json();

        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = "";
            data.resultado.forEach(proc => {
                const valor = proc.valorTotalEstimado ? proc.valorTotalEstimado.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : "Valor não divulgado";
                lista.innerHTML += `
                    <li class="result-item">
                        <strong>Órgão:</strong> ${proc.orgaoEntidadeRazaoSocial}<br>
                        <strong>Objeto:</strong> ${proc.objetoCompra.substring(0, 80)}...<br>
                        <span class="badge">Valor Estimado: ${valor}</span>
                    </li>`;
            });
        } else {
            lista.innerHTML = "<li>Nenhum pregão recente encontrado.</li>";
        }
    } catch (error) {
        console.error("Erro no Backend Licitações:", error);
        lista.innerHTML = `<li style='color:red;'>O servidor backend está offline.</li>`;
    }
}