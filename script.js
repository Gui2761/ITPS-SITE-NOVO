const MEU_BACKEND_URL = "http://127.0.0.1:8000";

window.onload = () => {
    carregarLicitacoesPNCP();
    carregarDiarioOficial();
    carregarManifestacoesFalaBR();
};

async function buscarMaterial() {
    const termo = document.getElementById('catmat-input').value.trim();
    const lista = document.getElementById('catmat-results');
    
    if(!termo) return;
    lista.innerHTML = "<li><div class='loader'></div> Buscando...</li>";

    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/materiais?termo=${encodeURIComponent(termo)}`);
        const data = await response.json();

        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = data.resultado.map(item => `
                <li class="result-item">
                    <strong>Cód: ${item.codigoItem}</strong><br>
                    <span>${item.descricaoItem}</span>
                </li>`).join('');
        } else {
            lista.innerHTML = "<li>Nenhum material encontrado.</li>";
        }
    } catch (e) {
        lista.innerHTML = "<li style='color:red;'>Erro na conexão.</li>";
    }
}

async function carregarLicitacoesPNCP() {
    const lista = document.getElementById('licitacoes-results');
    try {
        // Datas automáticas: último mês
        const fim = new Date().toISOString().split('T')[0];
        const inicio = new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0];
        
        const response = await fetch(`${MEU_BACKEND_URL}/api/licitacoes?data_inicio=${inicio}&data_fim=${fim}`);
        const data = await response.json();
        
        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = data.resultado.map(proc => `
                <li class="result-item">
                    <strong>🏛️ ${proc.orgaoEntidade.razaoSocial}</strong><br>
                    <small>${proc.objetoCompra.substring(0, 100)}...</small><br>
                    <span class="badge" style="background:#28a745; color:white; padding:2px 5px; border-radius:4px; font-size:11px;">
                        ${proc.valorTotalEstimado.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                </li>`).join('');
        } else {
            lista.innerHTML = "<li>Nenhum edital recente no PNCP.</li>";
        }
    } catch (e) {
        lista.innerHTML = "<li>Erro ao carregar licitações.</li>";
    }
}

async function carregarDiarioOficial() {
    const lista = document.getElementById('diario-results');
    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/diario-oficial`);
        const data = await response.json();
        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = data.resultado.map(noticia => `
                <li class="result-item" style="border-left: 3px solid #009639; padding-left: 10px; margin-bottom: 10px;">
                    <small>🗓️ ${noticia.data}</small><br>
                    <a href="${noticia.link}" target="_blank" style="color:#003399; font-weight:bold; text-decoration:none;">
                        ${noticia.titulo}
                    </a>
                </li>`).join('');
        } else {
            lista.innerHTML = "<li>Nenhuma menção ao ITPS hoje.</li>";
        }
    } catch (e) {
        lista.innerHTML = "<li>Erro no Radar IOSE.</li>";
    }
}

async function carregarManifestacoesFalaBR() {
    const lista = document.getElementById('falabr-list');
    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/falabr/manifestacoes`);
        const data = await response.json();
        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = data.resultado.map(m => `
                <li class="result-item">
                    <strong>Prot: ${m.NumProtocolo}</strong><br>
                    <small>Status: ${m.Situacao}</small>
                </li>`).join('');
        } else {
            lista.innerHTML = "<li>Sem manifestações pendentes.</li>";
        }
    } catch (e) {
        lista.innerHTML = "<li>Erro na Ouvidoria.</li>";
    }
}