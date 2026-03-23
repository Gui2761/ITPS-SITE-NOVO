const MEU_BACKEND_URL = "http://127.0.0.1:8000";

window.onload = () => {
    carregarLicitacoesPNCP();
    carregarDiarioOficial();
    carregarManifestacoesFalaBR();
};

async function carregarDiarioOficial() {
    const lista = document.getElementById('diario-results');
    lista.innerHTML = "<li><div class='loader'></div> Consultando IOSE...</li>";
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
            lista.innerHTML = "<li>Nenhuma menção ao ITPS encontrada.</li>";
        }
    } catch (e) {
        lista.innerHTML = "<li style='color:red;'>Servidor de Radar Offline.</li>";
    }
}

async function carregarManifestacoesFalaBR() {
    const lista = document.getElementById('falabr-list');
    lista.innerHTML = "<li>Carregando...</li>";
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
        lista.innerHTML = "<li>Erro ao conectar ao Fala.BR.</li>";
    }
}

async function carregarLicitacoesPNCP() {
    const lista = document.getElementById('licitacoes-results');
    lista.innerHTML = "<li>Buscando editais...</li>";
    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/licitacoes?data_inicio=2026-02-13&data_fim=2026-03-13`);
        const data = await response.json();
        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = data.resultado.map(proc => `
                <li class="result-item">
                    <strong>${proc.orgaoEntidade.razaoSocial}</strong><br>
                    <small>${proc.objetoCompra}</small>
                </li>`).join('');
        } else {
            lista.innerHTML = "<li>Nenhum edital encontrado no PNCP.</li>";
        }
    } catch (e) {
        lista.innerHTML = "<li>Erro nas Licitações.</li>";
    }
}