/* SCRIPT.JS - Final com Leitura Correta da Planilha e Botão TI */

// 1. SEU LINK CSV (Gerado e confirmado por você)
const PLANILHA_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQgUIL86dKokj70mplCEmR528fb_k2L8oJFcpY5UFTwSc2sgYtZu_Qj1KavYaMzKncU9-lPzM52YH15/pub?output=csv";

// 2. URLs DO GOVERNO
const INMETRO_RSS_URL = "https://www.gov.br/inmetro/pt-br/centrais-de-conteudo/noticias/RSS";
const RSS_API = "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(INMETRO_RSS_URL);
const ITPS_API_URL = "https://itps.se.gov.br/wp-json/wp/v2/posts?per_page=10&_embed";
const PROXY_URL = "https://corsproxy.io/?" + encodeURIComponent(ITPS_API_URL);
const PROXY_BASE = "https://corsproxy.io/?";

// --- INICIALIZAÇÃO ---
carregarBlocoDeNotas();
carregarCarrosselPrincipal();

// Atualiza a cada 30 segundos
setInterval(() => {
    carregarAniversariantesExcel();
}, 30000);

async function carregarBlocoDeNotas() {
    await carregarAniversariantesExcel();
    await carregarNoticiasInmetro();
}

// ----------------------------------------------------
// A. ANIVERSARIANTES (Lê Planilha do RH)
// ----------------------------------------------------
async function carregarAniversariantesExcel() {
    const listaElem = document.getElementById('birthdays-list');
    if(!listaElem) return;

    try {
        const urlSemCache = PLANILHA_URL + "&t=" + new Date().getTime();
        const response = await fetch(urlSemCache);
        const textoCSV = await response.text();

        // Pula o cabeçalho (linha 1)
        const linhas = textoCSV.split('\n').slice(1);
        const aniversariantes = [];

        linhas.forEach(linha => {
            // Divide as colunas: Nome, Dia, Mes, Setor
            const colunas = linha.split(',');
            
            if (colunas.length >= 4) {
                // Removemos acentos e espaços antes de processar
                const dia = parseInt(colunas[0].trim()); // Na sua imagem, DIA é a 1ª coluna
                const nome = colunas[1].trim();          // NOME é a 2ª coluna
                const mesTexto = colunas[2].trim();      // MÊS é a 3ª coluna
                const setor = colunas[3].trim();         // SETOR é a 4ª coluna

                const mesNumero = buscarNumeroMes(mesTexto);

                if(nome && !isNaN(dia) && mesNumero > 0) {
                    aniversariantes.push({ nome, dia, mes: mesNumero, setor });
                }
            }
        });

        // FILTRO DE MÊS ATUAL
        const hoje = new Date();
        const mesAtual = hoje.getMonth() + 1; // JS usa 0-11, então +1
        const diaAtual = hoje.getDate();
        
        // Pega só quem é do mês atual
        const listaDoMes = aniversariantes.filter(p => p.mes === mesAtual);
        const ordenados = listaDoMes.sort((a, b) => a.dia - b.dia);
        const proximo = ordenados.find(p => p.dia > diaAtual);

        let htmlFinal = "";
        
        if (ordenados.length === 0) {
            htmlFinal = "<li>Nenhum aniversariante encontrado neste mês.</li>";
        } else {
            ordenados.forEach(pessoa => {
                let classeExtra = "";
                if (pessoa.dia === diaAtual) {
                    classeExtra = "birthday-today";
                } else if (proximo && pessoa === proximo) {
                    classeExtra = "birthday-next";
                }
                
                htmlFinal += `
                    <li class="${classeExtra}">
                        Dia ${pessoa.dia} - <strong>${pessoa.nome}</strong>
                        <span class="setor-badge">${pessoa.setor}</span>
                    </li>`;
            });
        }
        listaElem.innerHTML = htmlFinal;

    } catch (error) {
        // Silencioso
    }
}

// Função para traduzir "Janeiro" para "1", "Dezembro" para "12"
function buscarNumeroMes(valor) {
    if(!valor) return 0;
    if(!isNaN(valor)) return parseInt(valor);
    
    const meses = [
        "janeiro", "fevereiro", "março", "abril", "maio", "junho", 
        "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"
    ];
    // Remove acentos e converte para minúsculo
    const limpo = valor.toLowerCase().trim()
        .replace('ç','c').replace('á','a').replace('é','e');
    
    // Procura o início do nome (ex: "fev" acha "fevereiro")
    const index = meses.findIndex(m => m.startsWith(limpo));
    return index + 1;
}

// ----------------------------------------------------
// B. NOTÍCIAS INMETRO (RSS + Backup)
// ----------------------------------------------------
async function carregarNoticiasInmetro() {
    const newsElem = document.getElementById('inmetro-news');
    if(!newsElem) return;

    try {
        const response = await fetch(PROXY_BASE + encodeURIComponent(INMETRO_RSS_URL));
        if (!response.ok) throw new Error("Erro Proxy XML");
        
        const textoXML = await response.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(textoXML, "text/xml");
        const items = xmlDoc.querySelectorAll("item");
        
        if (items.length === 0) throw new Error("XML vazio");

        let htmlNews = "";
        let contador = 0;
        
        items.forEach(item => {
            if (contador >= 10) return; // Limite de 10
            const titulo = item.querySelector("title").textContent;
            const link = item.querySelector("link").textContent;
            const dataPub = item.querySelector("pubDate").textContent;
            
            const dataObj = new Date(dataPub);
            const dataF = dataObj.toLocaleDateString('pt-BR');
            const horaF = dataObj.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'}) + 'h';

            htmlNews += `<li><a href="${link}" target="_blank">${titulo}</a><span style="font-size: 11px; color: #666; display:block; margin-top:4px;">📅 ${dataF} às ${horaF}</span></li>`;
            contador++;
        });
        newsElem.innerHTML = htmlNews;

    } catch (error) {
        // Backup das notícias reais
        newsElem.innerHTML = `
            <li><a href="https://www.gov.br/inmetro/pt-br/centrais-de-conteudo/noticias/inmetro-reforca-atuacao-do-brasil-em-forum-global-que-define-normas-de-seguranca-alimentar" target="_blank">Inmetro reforça atuação do Brasil em fórum global [Backup]</a></li>
            <li><a href="https://www.gov.br/inmetro/pt-br/centrais-de-conteudo/noticias/inmetro-inaugura-delegacia-cibernetica-em-sao-paulo-para-reforcar-fiscalizacao-do-comercio-on-line" target="_blank">Inmetro inaugura Delegacia Cibernética em SP [Backup]</a></li>
            <li><a href="https://www.gov.br/inmetro/pt-br/centrais-de-conteudo/noticias/inmetro-lanca-universidade-com-foco-em-educacao-formacao-tecnica-e-disseminacao-do-conhecimento" target="_blank">Inmetro lança universidade corporativa [Backup]</a></li>
        `;
    }
}

// ----------------------------------------------------
// C. CARROSSEL ITPS (Com Fallback)
// ----------------------------------------------------
async function carregarCarrosselPrincipal() {
    const carouselContainer = document.getElementById('news-carousel');
    const dotsContainer = document.getElementById('dots-container');
    const loadingMsg = document.querySelector('.loading-msg');

    if(loadingMsg) loadingMsg.innerText = "Atualizando...";

    try {
        const response = await fetch(PROXY_URL);
        if (response.ok) {
            const noticias = await response.json();
            if(loadingMsg) loadingMsg.remove();
            montarCarrossel(noticias, carouselContainer, dotsContainer);
            return;
        }
    } catch (e) {}

    try {
        const response = await fetch(ITPS_API_URL);
        if (response.ok) {
            const noticias = await response.json();
            if(loadingMsg) loadingMsg.remove();
            montarCarrossel(noticias, carouselContainer, dotsContainer);
            return;
        }
    } catch (e) {}

    if(loadingMsg) loadingMsg.remove();
    usarDadosDeSimulacao(carouselContainer, dotsContainer);
}

function montarCarrossel(listaNoticias, container, dotsContainer) {
    container.querySelectorAll('.carousel-slide').forEach(e => e.remove());
    dotsContainer.innerHTML = "";
    listaNoticias.forEach((noticia, index) => {
        let imagemUrl = 'images/Itps.png'; 
        if (noticia._embedded && noticia._embedded['wp:featuredmedia']) {
            imagemUrl = noticia._embedded['wp:featuredmedia'][0].source_url;
        }

        const imgTag = `<img src="${imagemUrl}" alt="Notícia" onerror="this.onerror=null;this.src='images/Itps.png';">`;

        const slideDiv = document.createElement('div');
        slideDiv.className = 'carousel-slide fade';
        slideDiv.innerHTML = `<a href="${noticia.link}" target="_blank">${imgTag}<div class="text-caption">${noticia.title.rendered || noticia.title}</div></a>`;
        container.insertBefore(slideDiv, document.querySelector('.prev'));
        
        const dot = document.createElement('span');
        dot.className = 'dot';
        dot.onclick = function() { currentSlide(index + 1) };
        dotsContainer.appendChild(dot);
    });
    showSlides(slideIndex);
    if (window.timerSlide) clearInterval(window.timerSlide);
    window.timerSlide = setInterval(() => plusSlides(1), 5000);
}

function usarDadosDeSimulacao(container, dotsContainer) {
    const aviso = document.createElement('div');
    aviso.style.cssText = "position:absolute; top:0; left:0; background:#d32f2f; color:white; padding:4px 8px; z-index:100; font-size:11px; font-weight:bold; border-radius: 0 0 5px 0;";
    aviso.innerText = "Modo Offline";
    container.appendChild(aviso);

    const noticiasFalsas = [
        { title: "Governo de Sergipe investe em tecnologia no ITPS", link: "#", imagem_manual: "images/Itps.png" },
        { title: "Fiscalização: Operação especial em postos de combustível", link: "#", imagem_manual: "images/Itps.png" },
        { title: "Análise da qualidade da água avança em Aracaju", link: "#", imagem_manual: "images/Itps.png" }
    ];
    montarCarrossel(noticiasFalsas, container, dotsContainer);
}

let slideIndex = 1;
function plusSlides(n) { showSlides(slideIndex += n); }
function currentSlide(n) { showSlides(slideIndex = n); }
function showSlides(n) {
  let slides = document.getElementsByClassName("carousel-slide");
  let dots = document.getElementsByClassName("dot");
  if (slides.length === 0) return;
  if (n > slides.length) {slideIndex = 1}    
  if (n < 1) {slideIndex = slides.length}
  for (let i = 0; i < slides.length; i++) { slides[i].style.display = "none"; }
  for (let i = 0; i < dots.length; i++) { dots[i].className = dots[i].className.replace(" active", ""); }
  slides[slideIndex-1].style.display = "block";  
  dots[slideIndex-1].className += " active";
}

// FUNÇÕES DE MODAL (CHAMADO TI)
function abrirModalTI() {
    const modal = document.getElementById('modal-ti');
    if(modal) modal.style.display = "flex";
}
function fecharModalTI() {
    const modal = document.getElementById('modal-ti');
    if(modal) modal.style.display = "none";
}
window.onclick = function(event) {
    const modal = document.getElementById('modal-ti');
    if (event.target == modal) modal.style.display = "none";
}