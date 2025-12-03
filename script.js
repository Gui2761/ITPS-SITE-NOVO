/* SCRIPT.JS - Versão Final: Auto-Update + Destaques Visuais */

// 1. SEU LINK CSV (Planilha do Google)
const PLANILHA_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vT91pWPUzJiJmnNplm509vOZzHqf7kCq6SYc9z6zjLNSdZxJp0e308vFSkwAXwUVI30YUfLPzHl8GCu/pub?output=csv";

// 2. URLs DO GOVERNO
const INMETRO_RSS_URL = "https://www.gov.br/inmetro/pt-br/centrais-de-conteudo/noticias/RSS";
const RSS_API = "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(INMETRO_RSS_URL);
const ITPS_API_URL = "https://itps.se.gov.br/wp-json/wp/v2/posts?per_page=3&_embed";
const PROXY_URL = "https://corsproxy.io/?" + encodeURIComponent(ITPS_API_URL);

// --- INICIALIZAÇÃO ---
carregarBlocoDeNotas();
carregarCarrosselPrincipal();

// Atualiza a lista a cada 30 segundos sem recarregar a página
setInterval(() => {
    carregarAniversariantesExcel();
}, 30000);

async function carregarBlocoDeNotas() {
    await carregarAniversariantesExcel();
    await carregarNoticiasInmetro();
}

// ----------------------------------------------------
// A. ANIVERSARIANTES (Lógica Hoje vs Próximo)
// ----------------------------------------------------
async function carregarAniversariantesExcel() {
    const listaElem = document.getElementById('birthdays-list');
    if(!listaElem) return;

    try {
        // Cache Busting: Adiciona número aleatório para baixar versão nova
        const urlSemCache = PLANILHA_URL + "&t=" + new Date().getTime();
        
        const response = await fetch(urlSemCache);
        const textoCSV = await response.text();

        const linhas = textoCSV.split('\n').slice(1);
        const aniversariantes = [];

        linhas.forEach(linha => {
            const colunas = linha.split(',');
            if (colunas.length >= 4) {
                const nome = colunas[0].trim();
                const dia = parseInt(colunas[1].trim());
                const mesTexto = colunas[2].trim();
                const setor = colunas[3].trim();
                
                // Converte mês (texto ou numero)
                const mesNumero = buscarNumeroMes(mesTexto);

                if(nome && !isNaN(dia) && mesNumero > 0) {
                    aniversariantes.push({ nome, dia, mes: mesNumero, setor });
                }
            }
        });

        // DATAS DE HOJE
        const hoje = new Date();
        const mesAtual = hoje.getMonth() + 1; 
        const diaAtual = hoje.getDate();
        
        // Filtra mês atual e ordena por dia
        const listaDoMes = aniversariantes.filter(p => p.mes === mesAtual);
        const ordenados = listaDoMes.sort((a, b) => a.dia - b.dia);
        
        // Encontra o PRÓXIMO (Alguém com dia maior que hoje)
        // Se a pessoa faz aniversário HOJE, ela não é o próximo, é o "hoje".
        const proximoFuturo = ordenados.find(p => p.dia > diaAtual);

        let htmlFinal = "";
        
        if (ordenados.length === 0) {
            htmlFinal = "<li>Nenhum aniversariante neste mês.</li>";
        } else {
            ordenados.forEach(pessoa => {
                let classeExtra = "";
                
                // 1. É HOJE? (Verde Pulsante)
                if (pessoa.dia === diaAtual) {
                    classeExtra = "birthday-today";
                } 
                // 2. É o PRÓXIMO DA LISTA? (Amarelo Aviso)
                else if (proximoFuturo && pessoa === proximoFuturo) {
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
        // Erro silencioso durante auto-update para não atrapalhar o usuário
        console.warn("Tentativa de atualização falhou", error);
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

// ----------------------------------------------------
// B. NOTÍCIAS INMETRO
// ----------------------------------------------------
async function carregarNoticiasInmetro() {
    const newsElem = document.getElementById('inmetro-news');
    if(!newsElem) return;

    try {
        const response = await fetch(RSS_API);
        const data = await response.json();
        if (data.status !== 'ok') throw new Error("Erro Feed");
        
        const noticias = data.items.slice(0, 4); 
        let htmlNews = "";
        
        noticias.forEach(noticia => {
            const dataOriginal = new Date(noticia.pubDate);
            const dataF = dataOriginal.toLocaleDateString('pt-BR');
            const horaF = dataOriginal.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'}) + 'h';
            htmlNews += `<li><a href="${noticia.link}" target="_blank">${noticia.title}</a><span style="font-size: 11px; color: #666; display:block; margin-top:4px;">📅 ${dataF} às ${horaF}</span></li>`;
        });
        newsElem.innerHTML = htmlNews;

    } catch (error) {
        newsElem.innerHTML = `
            <li><a href="https://www.gov.br/inmetro" target="_blank">Inmetro reforça atuação do Brasil</a><span style="font-size: 11px; color: #666; display:block; margin-top:4px;">📅 01/12/2025</span></li>
            <li><a href="https://www.gov.br/inmetro" target="_blank">Inmetro inaugura Delegacia Cibernética</a><span style="font-size: 11px; color: #666; display:block; margin-top:4px;">📅 28/11/2025</span></li>
            <li><a href="https://www.gov.br/inmetro" target="_blank">Inmetro lança universidade corporativa</a><span style="font-size: 11px; color: #666; display:block; margin-top:4px;">📅 28/11/2025</span></li>
        `;
    }
}

// ----------------------------------------------------
// C. CARROSSEL ITPS
// ----------------------------------------------------
async function carregarCarrosselPrincipal() {
    const carouselContainer = document.getElementById('news-carousel');
    const dotsContainer = document.getElementById('dots-container');
    const loadingMsg = document.querySelector('.loading-msg');

    try {
        if(loadingMsg) loadingMsg.innerText = "Atualizando...";
        let response = await fetch(PROXY_URL);
        if (!response.ok) { response = await fetch(ITPS_API_URL); }
        if (!response.ok) throw new Error("Bloqueio");
        const noticias = await response.json();
        if(loadingMsg) loadingMsg.remove();
        montarCarrossel(noticias, carouselContainer, dotsContainer);
    } catch (error) {
        if(loadingMsg) loadingMsg.remove();
        usarDadosDeSimulacao(carouselContainer, dotsContainer);
    }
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