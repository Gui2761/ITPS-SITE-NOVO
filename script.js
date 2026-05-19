const MEU_BACKEND_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || !window.location.hostname 
    ? "http://localhost:8000" 
    : "http://172.23.6.112:8000";

window.onload = () => {
    carregarNoticiasITPS();
    carregarDiarioOficial();
};

/**
 * 1. CARROSSEL DE NOTÍCIAS (API WORDPRESS ITPS)
 */
async function carregarNoticiasITPS() {
    const esteira = document.getElementById('carrossel-esteira');
    const dotsContainer = document.getElementById('carrossel-dots');
    const btnPrev = document.getElementById('btn-prev-slide');
    const btnNext = document.getElementById('btn-next-slide');
    
    if (!esteira) return;

    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/noticias`);
        const data = await response.json();
        
        if (data.resultado && data.resultado.length > 0) {
            let htmlSlider = '';
            let htmlDots = '';
            
            data.resultado.forEach((n, index) => {
                htmlSlider += `
                    <a href="${n.link}" target="_blank" style="min-width: 100%; height: 100%; position: relative; display: block; text-decoration: none;">
                        <img src="${n.imagem}" alt="Notícia" style="width: 100%; height: 100%; object-fit: cover;">
                        <div style="position: absolute; bottom: 0; left: 0; width: 100%; background: linear-gradient(to top, rgba(0,0,0,0.95), rgba(0,0,0,0.7), transparent); padding: 50px 20px 30px 20px; box-sizing: border-box;">
                            <h2 style="color: white; margin: 0 0 8px 0; font-size: 24px; font-family: Arial, sans-serif; text-shadow: 1px 1px 3px rgba(0,0,0,0.8); line-height: 1.3;">${n.titulo}</h2>
                            <span style="color: #ddd; font-size: 14px; font-weight: bold; border-bottom: 2px solid #ff7a59; padding-bottom: 4px;">${n.data}</span>
                        </div>
                    </a>
                `;
                htmlDots += `<div class="dot-btn" data-index="${index}" style="width: 12px; height: 12px; border-radius: 50%; background-color: ${index === 0 ? 'white' : 'rgba(255,255,255,0.4)'}; cursor: pointer; transition: 0.3s; box-shadow: 0 1px 3px rgba(0,0,0,0.5);"></div>`;
            });
            
            esteira.innerHTML = htmlSlider;
            if(dotsContainer) dotsContainer.innerHTML = htmlDots;
            
            if (data.resultado.length > 1) {
                btnPrev.style.display = 'block';
                btnNext.style.display = 'block';
            }

            let slideAtual = 0;
            const totalSlides = data.resultado.length;
            let autoPlayInterval;
            
            function atualizarCarrossel() {
                esteira.style.transform = `translateX(-${slideAtual * 100}%)`;
                if(dotsContainer) {
                    Array.from(dotsContainer.children).forEach((dot, idx) => {
                        dot.style.backgroundColor = idx === slideAtual ? 'white' : 'rgba(255,255,255,0.4)';
                    });
                }
            }

            function proximoSlide() {
                slideAtual = (slideAtual + 1) % totalSlides;
                atualizarCarrossel();
            }

            function slideAnterior() {
                slideAtual = (slideAtual - 1 + totalSlides) % totalSlides;
                atualizarCarrossel();
            }

            function iniciarAutoPlay() {
                clearInterval(autoPlayInterval);
                autoPlayInterval = setInterval(proximoSlide, 6000); 
            }

            btnNext.onclick = () => { proximoSlide(); iniciarAutoPlay(); };
            btnPrev.onclick = () => { slideAnterior(); iniciarAutoPlay(); };
            
            document.querySelectorAll('.dot-btn').forEach(dot => {
                dot.onclick = (e) => {
                    slideAtual = parseInt(e.target.getAttribute('data-index'));
                    atualizarCarrossel();
                    iniciarAutoPlay();
                };
            });

            iniciarAutoPlay();

        } else {
            esteira.innerHTML = "<div style='width: 100%; text-align: center; color: white; padding-top: 50px;'>Nenhuma notícia recente encontrada.</div>";
        }
    } catch (e) { 
        console.error("Erro Notícias:", e);
        esteira.innerHTML = "<div style='width: 100%; text-align: center; color: #ffcccc; padding-top: 50px;'>Erro ao carregar o feed de notícias do ITPS.</div>"; 
    }
}

/**
 * 2. RADAR DIÁRIO OFICIAL (IOSE)
 */
async function carregarDiarioOficial() {
    const lista = document.getElementById('diario-results');
    if (!lista) return;

    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/diario-oficial`);
        const data = await response.json();
        
        if (data.resultado && data.resultado.length > 0) {
            lista.innerHTML = data.resultado.map(n => `
                <li class="result-item" style="border-left: 4px solid #009639; padding-left:10px; margin-bottom:12px;">
                    <small style="color: #666; font-weight: bold;">🗓️ ${n.data}</small><br>
                    <a href="${n.link}" target="_blank" style="color:#003399; font-weight:bold; text-decoration:none; font-size: 13px; display: block; margin-top: 2px;">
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