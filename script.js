const MEU_BACKEND_URL = "http://127.0.0.1:8000";

// --- INICIALIZAÇÃO ---
window.onload = () => {
    carregarLicitacoesPNCP();
    carregarDiarioOficial();
};

// Ferramenta 1: CATMAT (Materiais)
async function buscarMaterial() {
    const termo = document.getElementById('catmat-input').value.trim();
    const lista = document.getElementById('catmat-results');
    const btn = document.getElementById('btn-catmat');
    
    if(!termo) return;
    lista.innerHTML = `<li><div class="loader"></div> Buscando...</li>`;
    btn.disabled = true;

    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/materiais?termo=${encodeURIComponent(termo)}`);
        const data = await response.json();

        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = "";
            data.resultado.forEach(item => {
                lista.innerHTML += `
                    <li class="result-item">
                        <strong>Cód Item:</strong> ${item.codigoItem}<br>
                        <span>${item.descricaoItem}</span>
                    </li>`;
            });
        } else {
            lista.innerHTML = "<li>Nenhum material encontrado.</li>";
        }
    } catch (error) {
        lista.innerHTML = `<li style='color:red;'>Servidor Backend Offline</li>`;
    }
    btn.disabled = false;
}

// Ferramenta 2: Licitações (RESOLVE O ERRO DE MAPEAMENTO)
async function carregarLicitacoesPNCP() {
    const lista = document.getElementById('licitacoes-results');
    try {
        // Fixando a data de hoje: 13/03/2026
        const hoje = new Date(2026, 2, 13); // Mês é base 0 (2 = Março)
        const dataFim = "2026-03-13";
        
        // Data de início: 1 mês atrás (13/02/2026)
        const dataInicio = "2026-02-13";
        
        console.log(`Buscando PNCP de ${dataInicio} até ${dataFim}`);

        const response = await fetch(`${MEU_BACKEND_URL}/api/licitacoes?data_inicio=${dataInicio}&data_fim=${dataFim}`);
        
        if (!response.ok) {
            const erroData = await response.json();
            throw new Error(erroData.detalhe || "Erro no servidor");
        }

        const data = await response.json();

        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = "";
            data.resultado.forEach(proc => {
                const orgao = proc.orgaoEntidade ? proc.orgaoEntidade.razaoSocial : "Órgão não informado";
                const objeto = proc.objetoCompra || "Sem descrição";
                const valor = proc.valorTotalEstimado 
                    ? proc.valorTotalEstimado.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) 
                    : "Ver edital";

                lista.innerHTML += `
                    <li class="result-item">
                        <strong>🏛️ ${orgao}</strong><br>
                        <small>${objeto.substring(0, 120)}...</small><br>
                        <span class="badge" style="background:#28a745; color:white; padding:2px 5px; border-radius:4px; font-size:11px;">${valor}</span>
                    </li>`;
            });
        } else {
            lista.innerHTML = "<li>Nenhum edital encontrado para o período em Sergipe.</li>";
        }
    } catch (error) {
        console.error("Erro no fetch:", error);
        lista.innerHTML = `<li style='color:red;'>Erro: ${error.message}</li>`;
    }
}

// Ferramenta 3: Raspador Diário Oficial (FUNÇÃO QUE ESTAVA FALTANDO)
async function carregarDiarioOficial() {
    const lista = document.getElementById('diario-results');
    if(!lista) return;

    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/diario-oficial`);
        const data = await response.json();

        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = "";
            data.resultado.forEach(noticia => {
                lista.innerHTML += `
                    <li class="result-item">
                        <small>🗓️ ${noticia.data}</small><br>
                        <a href="${noticia.link}" target="_blank" style="color:#003399; font-weight:bold; text-decoration:none;">
                            ${noticia.titulo}
                        </a>
                    </li>`;
            });
        } else {
            lista.innerHTML = "<li>Nenhuma atualização do ITPS encontrada.</li>";
        }
    } catch (error) {
        lista.innerHTML = `<li style='color:red;'>Erro no radar do Diário Oficial.</li>`;
    }
}