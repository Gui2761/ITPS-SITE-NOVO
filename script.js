const MEU_BACKEND_URL = "http://127.0.0.1:8000";

window.onload = () => {
    // Inicia o carregamento automático dos painéis ao abrir a página
    carregarLicitacoesPNCP();
    carregarDiarioOficial();
    carregarManifestacoesFalaBR();
};

/**
 * 1. PAINEL DE LICITAÇÕES (PNCP)
 * Consome o scraping de Atas de Registro de Preços do ITPS
 */
async function carregarLicitacoesPNCP() {
    const lista = document.getElementById('licitacoes-results');
    if (!lista) return;

    lista.innerHTML = "<li><div class='loader'></div> Sincronizando com PNCP...</li>";
    
    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/licitacoes`);
        const data = await response.json();
        
        if (data.resultado && data.resultado.length > 0) {
            // Renderiza cada ata encontrada com o link direto extraído
            lista.innerHTML = data.resultado.map(p => `
                <li class="result-item" style="margin-bottom: 12px; border-bottom: 1px solid #eee; padding-bottom: 8px;">
                    <strong>🏛️ ${p.orgao}</strong><br>
                    <small>${p.objeto}</small><br>
                    <a href="${p.link}" target="_blank" style="color:#003399; font-size:12px; font-weight:bold; text-decoration:underline;">
                        Ver detalhes no PNCP
                    </a>
                </li>`).join('');
        } else {
            lista.innerHTML = "<li>Nenhuma ata recente encontrada no PNCP.</li>";
        }
    } catch (e) { 
        console.error("Erro PNCP:", e);
        lista.innerHTML = "<li>Erro ao conectar com o serviço de licitações.</li>"; 
    }
}

/**
 * 2. CONSULTA DE MATERIAIS (CATMAT)
 * Pesquisa no catálogo oficial SIASG conforme o termo digitado
 */
async function buscarMaterial() {
    const input = document.getElementById('catmat-input');
    const lista = document.getElementById('catmat-results');
    if (!input || !lista) return;

    const termo = input.value.trim();
    if (!termo) {
        alert("Por favor, digite um termo para busca.");
        return;
    }
    
    lista.innerHTML = "<li><div class='loader'></div> Procurando no CATMAT...</li>";
    
    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/materiais?termo=${encodeURIComponent(termo)}`);
        const data = await response.json();
        
        if (data.resultado && data.resultado.length > 0) {
            // Exibe o código e a descrição retornados pela API de compras
            lista.innerHTML = data.resultado.map(m => `
                <li class="result-item">
                    <strong>Cód: ${m.codigoItem}</strong><br>
                    <span>${m.descricaoItem}</span>
                </li>`).join('');
        } else { 
            lista.innerHTML = "<li>Nenhum material encontrado para este termo.</li>"; 
        }
    } catch (e) { 
        console.error("Erro CATMAT:", e);
        lista.innerHTML = "<li>Erro na busca de materiais.</li>"; 
    }
}

/**
 * 3. RADAR DIÁRIO OFICIAL (IOSE)
 * Consome o scraping do Diário Oficial de Sergipe
 */
async function carregarDiarioOficial() {
    const lista = document.getElementById('diario-results');
    if (!lista) return;

    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/diario-oficial`);
        const data = await response.json();
        
        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = data.resultado.map(n => `
                <li class="result-item" style="border-left: 3px solid #009639; padding-left:10px; margin-bottom:10px;">
                    <small>🗓️ ${n.data}</small><br>
                    <a href="${n.link}" target="_blank" style="color:#003399; font-weight:bold; text-decoration:none;">
                        ${n.titulo}
                    </a>
                </li>`).join('');
        } else {
            lista.innerHTML = "<li>Nenhuma publicação recente no IOSE.</li>";
        }
    } catch (e) { 
        console.error("Erro IOSE:", e);
        lista.innerHTML = "<li>Erro ao carregar Radar IOSE.</li>"; 
    }
}
/**
 * 4. OUVIDORIA (FALA.BR)
 * Consome os dados simulados (Mock) gerados pelo backend
 */
async function carregarManifestacoesFalaBR() {
    const lista = document.getElementById('falabr-list');
    if (!lista) return;

    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/falabr/manifestacoes`);
        const data = await response.json();
        
        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = data.resultado.map(m => `
                <li style="margin-bottom: 12px; border-bottom: 1px dashed #ccc; padding-bottom: 8px;">
                    <strong style="color: #00285f;">Prot: ${m.protocolo}</strong><br>
                    <span style="font-size: 13px; color: #444;">${m.assunto}</span><br>
                    <span style="font-size: 11px; color: #009639; font-weight: bold;">Status: ${m.status}</span>
                </li>`).join('');
        } else {
            lista.innerHTML = "<li>Sem pendências na ouvidoria.</li>";
        }
    } catch (e) { 
        lista.innerHTML = "<li>Ouvidoria offline.</li>"; 
    }
}