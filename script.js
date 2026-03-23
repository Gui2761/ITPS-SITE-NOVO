const MEU_BACKEND_URL = "http://127.0.0.1:8000";

window.onload = () => {
    carregarLicitacoesPNCP();
    carregarDiarioOficial();
    carregarManifestacoesFalaBR();
};

async function carregarLicitacoesPNCP() {
    const lista = document.getElementById('licitacoes-results');
    lista.innerHTML = "<li><div class='loader'></div> Sincronizando com PNCP...</li>";
    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/licitacoes`);
        const data = await response.json();
        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = data.resultado.map(p => `
                <li class="result-item">
                    <strong>🏛️ ${p.orgao}</strong><br>
                    <small>${p.objeto.substring(0, 90)}...</small><br>
                    <span class="badge" style="background:#28a745; color:white; padding:2px 5px; border-radius:4px; font-size:11px;">
                        ${p.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                </li>`).join('');
        } else {
            lista.innerHTML = "<li>Nenhum edital recente no PNCP.</li>";
        }
    } catch (e) { lista.innerHTML = "<li>Erro nas licitações.</li>"; }
}

async function buscarMaterial() {
    const termo = document.getElementById('catmat-input').value.trim();
    const lista = document.getElementById('catmat-results');
    if(!termo) return;
    lista.innerHTML = "<li><div class='loader'></div> Buscando no CATMAT...</li>";
    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/materiais?termo=${encodeURIComponent(termo)}`);
        const data = await response.json();
        if (data.resultado.length > 0) {
            lista.innerHTML = data.resultado.map(m => `
                <li class="result-item">
                    <strong>Cód: ${m.codigoItem}</strong><br>
                    <span>${m.descricaoItem}</span>
                </li>`).join('');
        } else { lista.innerHTML = "<li>Não encontrado.</li>"; }
    } catch (e) { lista.innerHTML = "<li>Erro no CATMAT.</li>"; }
}

async function carregarDiarioOficial() {
    const lista = document.getElementById('diario-results');
    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/diario-oficial`);
        const data = await response.json();
        lista.innerHTML = data.resultado.map(n => `
            <li class="result-item" style="border-left: 3px solid #009639; padding-left:10px; margin-bottom:10px;">
                <small>🗓️ ${n.data}</small><br>
                <a href="${n.link}" target="_blank" style="color:#003399; font-weight:bold; text-decoration:none;">${n.titulo}</a>
            </li>`).join('');
    } catch (e) { lista.innerHTML = "<li>Erro no Radar IOSE.</li>"; }
}

async function carregarManifestacoesFalaBR() {
    const lista = document.getElementById('falabr-list');
    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/falabr/manifestacoes`);
        const data = await response.json();
        lista.innerHTML = data.resultado.length > 0 ? "Manifestações OK" : "<li>Sem pendências.</li>";
    } catch (e) { lista.innerHTML = "<li>Erro Ouvidoria.</li>"; }
}