// 1. LINK DA PLANILHA (CSV) DE ANIVERSARIANTES
const PLANILHA_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQgUIL86dKokj70mplCEmR528fb_k2L8oJFcpY5UFTwSc2sgYtZu_Qj1KavYaMzKncU9-lPzM52YH15/pub?output=csv";

// --- INICIALIZAÇÃO GERAL ---
carregarAniversariantesExcel();
carregarLicitacoesPNCP(); // Inicia monitoramento do PNCP
carregarDiarioOficial();  // Inicia o Radar do Diário Oficial

setInterval(() => { carregarAniversariantesExcel(); }, 30000);

// --- A. ANIVERSARIANTES ---
async function carregarAniversariantesExcel() {
    const listaElem = document.getElementById('birthdays-list');
    if(!listaElem) return;

    try {
        const urlSemCache = PLANILHA_URL + "&t=" + new Date().getTime();
        const response = await fetch(urlSemCache);
        const textoCSV = await response.text();
        const linhas = textoCSV.split('\n').slice(1);
        const aniversariantes = [];

        linhas.forEach(linha => {
            const colunas = linha.split(',');
            if (colunas.length >= 4) {
                const dia = parseInt(colunas[0].trim());
                const nome = colunas[1].trim();
                const mesTexto = colunas[2].trim();
                const setor = colunas[3].trim();
                const mesNumero = buscarNumeroMes(mesTexto);
                if(nome && !isNaN(dia) && mesNumero > 0) {
                    aniversariantes.push({ nome, dia, mes: mesNumero, setor });
                }
            }
        });

        const hoje = new Date();
        const mesAtual = hoje.getMonth() + 1; 
        const diaAtual = hoje.getDate();
        const listaDoMes = aniversariantes.filter(p => p.mes === mesAtual);
        const ordenados = listaDoMes.sort((a, b) => a.dia - b.dia);
        const proximo = ordenados.find(p => p.dia >= diaAtual);

        let htmlFinal = "";
        if (ordenados.length === 0) {
            htmlFinal = "<li>Nenhum aniversariante encontrado neste mês.</li>";
        } else {
            ordenados.forEach(pessoa => {
                let classeExtra = "";
                if (pessoa.dia === diaAtual) { classeExtra = "birthday-today"; } 
                else if (proximo && pessoa === proximo) { classeExtra = "birthday-next"; }
                htmlFinal += `<li class="${classeExtra}">Dia ${pessoa.dia} - <strong>${pessoa.nome}</strong><span class="setor-badge">${pessoa.setor}</span></li>`;
            });
        }
        listaElem.innerHTML = htmlFinal;
    } catch (error) {
        console.error("Erro Planilha:", error);
        listaElem.innerHTML = "<li><i style='color:#666;'>Planilha bloqueada pela rede.</i></li>";
    }
}

function buscarNumeroMes(valor) {
    if(!valor) return 0;
    if(!isNaN(valor)) return parseInt(valor);
    const meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
    const limpo = valor.toLowerCase().trim().replace('ç','c').replace('á','a').replace('é','e');
    const index = meses.findIndex(m => m.startsWith(limpo));
    return index + 1;
}

// --- B. INTEGRAÇÃO VIA BACKEND PRÓPRIO (PYTHON) ---

const MEU_BACKEND_URL = "http://localhost:8000";

// Ferramenta 1: CATMAT (Materiais)
async function buscarMaterial() {
    const termo = document.getElementById('catmat-input').value.trim();
    const lista = document.getElementById('catmat-results');
    const btn = document.getElementById('btn-catmat');
    const avisoCache = document.getElementById('aviso-cache-catmat');
    
    if(!termo) return;
    
    // Estado de carregamento na Interface (Desativa o botão para evitar múltiplos cliques)
    lista.innerHTML = `<li><div class="loader"></div> Buscando no servidor...</li>`;
    btn.disabled = true;
    avisoCache.style.display = "none";

    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/materiais?termo=${encodeURIComponent(termo)}`);
        const data = await response.json();

        // Se o Backend avisou que o governo está fora e não há cache
        if (data.erro_interno) {
            lista.innerHTML = `<li style='color:red;'>${data.erro_interno}</li>`;
            btn.disabled = false;
            return;
        }

        // Deteta se o dado veio do Cache de Memória
        if (data.cache) {
            avisoCache.innerHTML = `⚠️ Governo instável. Mostrando última busca salva em: <strong>${data.ultima_atualizacao}</strong>`;
            avisoCache.style.display = "block";
        }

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
        lista.innerHTML = `<li style='color:red;'>O servidor backend (Python) está offline. Inicie o servidor FastAPI.</li>`;
    }
    
    // Reativa o botão
    btn.disabled = false;
}

// Ferramenta 2: Licitações
async function carregarLicitacoesPNCP() {
    const lista = document.getElementById('licitacoes-results');
    const avisoCache = document.getElementById('aviso-cache-licitacoes');

    try {
        let hoje = new Date();
        let dataFim = hoje.toISOString().split('T')[0];
        hoje.setMonth(hoje.getMonth() - 6); 
        let dataInicio = hoje.toISOString().split('T')[0];
        
        const response = await fetch(`${MEU_BACKEND_URL}/api/licitacoes?data_inicio=${dataInicio}&data_fim=${dataFim}`);
        const data = await response.json();

        if (data.erro_interno) {
            lista.innerHTML = `<li style='color:red;'>${data.erro_interno}</li>`;
            return;
        }

        if (data.cache) {
            avisoCache.innerHTML = `⚠️ Governo instável. Mostrando editais salvos em: <strong>${data.ultima_atualizacao}</strong>`;
            avisoCache.style.display = "block";
        }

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
        lista.innerHTML = `<li style='color:red;'>O servidor backend (Python) está offline. Inicie o servidor FastAPI.</li>`;
    }
}

// Ferramenta 3: Raspador Diário Oficial
async function carregarDiarioOficial() {
    const lista = document.getElementById('diario-results');
    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/diario-oficial`);
        const data = await response.json();

        if (data.erro_interno) {
            lista.innerHTML = `<li style='color:red;'>${data.erro_interno}</li>`;
            return;
        }

        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = "";
            data.resultado.forEach(noticia => {
                lista.innerHTML += `
                    <li class="result-item">
                        <span class="badge" style="background-color: #00285f; color: white; margin-top: 0; margin-bottom: 8px;">
                            🗓️ ${noticia.data}
                        </span><br>
                        <a href="${noticia.link}" target="_blank" style="color:#003399; font-weight:bold; text-decoration:none; font-size: 14px; line-height: 1.5;">
                            ${noticia.titulo}
                        </a>
                    </li>`;
            });
        } else {
            lista.innerHTML = "<li>Nenhuma citação do ITPS encontrada hoje.</li>";
        }
    } catch (error) {
        lista.innerHTML = `<li style='color:red;'>O robô do Diário Oficial está offline.</li>`;
    }
}