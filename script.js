const MEU_BACKEND_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || !window.location.hostname 
    ? "http://localhost:8000" 
    : "http://172.23.6.112:8000";

window.onload = () => {
    carregarNoticiasITPS();
    carregarDiarioOficial();
    carregarClimaAracaju();
    carregarMuralAvisos();
    configurarAdminAvisos();
    
    // Set current year in footer
    const yearEl = document.getElementById('current-year');
    if(yearEl) yearEl.textContent = new Date().getFullYear();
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
                    <a href="${n.link}" target="_blank" class="carousel-slide">
                        <img src="${n.imagem}" alt="Notícia">
                        <div class="slide-overlay">
                            <h2 class="slide-title">${n.titulo}</h2>
                            <span class="slide-date">${n.data}</span>
                        </div>
                    </a>
                `;
                htmlDots += `<button class="carousel-dot ${index === 0 ? 'active' : ''}" data-index="${index}" aria-label="Slide ${index + 1}"></button>`;
            });
            
            esteira.innerHTML = htmlSlider;
            if(dotsContainer) dotsContainer.innerHTML = htmlDots;
            
            if (data.resultado.length > 1) {
                btnPrev.style.display = 'flex';
                btnNext.style.display = 'flex';
            }

            let slideAtual = 0;
            const totalSlides = data.resultado.length;
            let autoPlayInterval;
            
            function atualizarCarrossel() {
                esteira.style.transform = `translateX(-${slideAtual * 100}%)`;
                if(dotsContainer) {
                    Array.from(dotsContainer.children).forEach((dot, idx) => {
                        if (idx === slideAtual) {
                            dot.classList.add('active');
                        } else {
                            dot.classList.remove('active');
                        }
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
            
            document.querySelectorAll('.carousel-dot').forEach(dot => {
                dot.onclick = (e) => {
                    slideAtual = parseInt(e.target.getAttribute('data-index'));
                    atualizarCarrossel();
                    iniciarAutoPlay();
                };
            });

            iniciarAutoPlay();

        } else {
            esteira.innerHTML = "<div style='width: 100%; text-align: center; color: var(--text-muted); padding-top: 50px;'>Nenhuma notícia recente encontrada.</div>";
        }
    } catch (e) { 
        console.error("Erro Notícias:", e);
        esteira.innerHTML = "<div style='width: 100%; text-align: center; color: var(--itps-red); padding-top: 50px;'>Erro ao carregar o feed de notícias do ITPS.</div>"; 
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
                <li class="result-item">
                    <small>🗓️ ${n.data}</small><br>
                    <a href="${n.link}" target="_blank">
                        ${n.titulo}
                    </a>
                </li>`).join('');
        } else {
            lista.innerHTML = "<li class='result-item'>Nenhuma publicação recente no IOSE.</li>";
        }
    } catch (e) { 
        console.error("Erro IOSE:", e);
        lista.innerHTML = "<li class='result-item'>Erro ao carregar Radar IOSE.</li>"; 
    }
}

/**
 * 3. WIDGET DE CLIMA (API OPEN-METEO)
 */
async function carregarClimaAracaju() {
    const iconEl = document.getElementById('clima-icon');
    const tempEl = document.getElementById('clima-temp');
    
    if (!tempEl) return;

    try {
        const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=-10.9111&longitude=-37.0717&current_weather=true");
        const data = await response.json();
        
        if (data && data.current_weather) {
            const temp = Math.round(data.current_weather.temperature);
            const code = data.current_weather.weathercode;
            
            // Mapeia códigos de clima da WMO para emojis elegantes
            let emoji = "☀️";
            if (code >= 1 && code <= 3) emoji = "⛅";
            else if (code >= 45 && code <= 48) emoji = "🌫️";
            else if (code >= 51 && code <= 67) emoji = "🌧️";
            else if (code >= 71 && code <= 77) emoji = "❄️";
            else if (code >= 80 && code <= 82) emoji = "🌦️";
            else if (code >= 95 && code <= 99) emoji = "⛈️";
            
            if(iconEl) iconEl.textContent = emoji;
            tempEl.textContent = `${temp}°C`;
        }
    } catch (e) {
        console.error("Erro ao carregar clima:", e);
    }
}

/**
 * 4. MURAL DE AVISOS DINÂMICO
 */
async function carregarMuralAvisos() {
    const container = document.getElementById('avisos-container');
    if (!container) return;

    try {
        const response = await fetch(`${MEU_BACKEND_URL}/api/avisos`);
        const data = await response.json();
        
        if (data.resultado && data.resultado.length > 0) {
            container.innerHTML = data.resultado.map(aviso => `
                <div class="aviso-card ${aviso.prioridade || 'geral'}">
                    <div class="aviso-header">
                        <span class="aviso-title">${aviso.titulo}</span>
                        <span class="aviso-date">${aviso.data_criacao}</span>
                    </div>
                    <div class="aviso-content">${aviso.conteudo}</div>
                </div>
            `).join('');
        } else {
            container.innerHTML = `
                <div style="padding: 20px; color: var(--text-muted); text-align: center; font-size: 13px;">
                    Nenhum aviso ou comunicado ativo no momento.
                </div>
            `;
        }
    } catch (e) {
        console.error("Erro ao carregar avisos:", e);
        container.innerHTML = `
            <div style="padding: 20px; color: var(--itps-red); text-align: center; font-size: 13px;">
                Erro ao conectar ao servidor de avisos.
            </div>
        `;
    }
}

/**
 * 5. ADMINISTRAÇÃO DO MURAL (MODAL E OPERAÇÕES)
 */
function configurarAdminAvisos() {
    const btnGear = document.getElementById('btn-admin-avisos');
    const modal = document.getElementById('admin-modal');
    const btnClose = document.getElementById('close-admin-modal');
    const btnValidate = document.getElementById('btn-validate-code');
    const inputPass = document.getElementById('admin-password');
    const authPhase = document.getElementById('auth-phase');
    const crudPhase = document.getElementById('crud-phase');
    const authError = document.getElementById('auth-error');
    
    const btnSave = document.getElementById('btn-save-aviso');
    const inputTitulo = document.getElementById('aviso-titulo');
    const inputConteudo = document.getElementById('aviso-conteudo');
    const selectPrioridade = document.getElementById('aviso-prioridade');
    const adminList = document.getElementById('admin-avisos-list');

    let adminCode = "";

    if (!btnGear || !modal) return;

    // Abrir modal
    btnGear.onclick = () => {
        modal.style.display = 'flex';
        authPhase.style.display = 'block';
        crudPhase.style.display = 'none';
        authError.style.display = 'none';
        inputPass.value = "";
        adminCode = "";
    };

    // Fechar modal
    btnClose.onclick = () => {
        modal.style.display = 'none';
    };

    // Fechar clicando fora
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    // Validar código
    btnValidate.onclick = async () => {
        const code = inputPass.value.trim();
        if (!code) return;

        try {
            // Testamos o código de acesso enviando um payload vazio para a API
            const testResponse = await fetch(`${MEU_BACKEND_URL}/api/avisos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    titulo: "",
                    conteudo: "",
                    prioridade: "geral",
                    codigo_acesso: code
                })
            });

            if (testResponse.status === 403) {
                authError.style.display = 'block';
            } else {
                authError.style.display = 'none';
                authPhase.style.display = 'none';
                crudPhase.style.display = 'block';
                adminCode = code;
                carregarListaAdmin();
            }
        } catch (e) {
            console.error("Erro na autenticação:", e);
            authError.textContent = "Erro ao validar no servidor backend.";
            authError.style.display = 'block';
        }
    };

    // Carregar avisos para remoção
    async function carregarListaAdmin() {
        if (!adminList) return;
        
        try {
            const response = await fetch(`${MEU_BACKEND_URL}/api/avisos`);
            const data = await response.json();
            
            if (data.resultado && data.resultado.length > 0) {
                adminList.innerHTML = data.resultado.map(aviso => `
                    <div class="admin-aviso-item">
                        <div class="admin-aviso-info">
                            <span class="admin-aviso-title">${aviso.titulo}</span>
                            <span class="admin-aviso-date">${aviso.data_criacao}</span>
                        </div>
                        <button class="delete-aviso-btn" data-id="${aviso.id}">🗑️</button>
                    </div>
                `).join('');
                
                // Adiciona listener de excluir
                document.querySelectorAll('.delete-aviso-btn').forEach(btn => {
                    btn.onclick = (e) => {
                        const id = btn.getAttribute('data-id');
                        mostrarConfirmacao(async () => {
                            await deletarAviso(id);
                        });
                    };
                });
            } else {
                adminList.innerHTML = `<div style="text-align: center; color: var(--text-muted); font-size: 13px; padding: 10px;">Nenhum aviso ativo.</div>`;
            }
        } catch (e) {
            adminList.innerHTML = `<div style="color: var(--itps-red); text-size: 13px;">Erro ao carregar lista de avisos.</div>`;
        }
    }

    // Criar aviso
    btnSave.onclick = async () => {
        const titulo = inputTitulo.value.trim();
        const conteudo = inputConteudo.value.trim();
        const prioridade = selectPrioridade.value;

        if (!titulo || !conteudo) {
            alert("Por favor, preencha todos os campos do aviso.");
            return;
        }

        try {
            const response = await fetch(`${MEU_BACKEND_URL}/api/avisos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    titulo: titulo,
                    conteudo: conteudo,
                    prioridade: prioridade,
                    codigo_acesso: adminCode
                })
            });

            if (response.ok) {
                inputTitulo.value = "";
                inputConteudo.value = "";
                // Recarregar
                await carregarMuralAvisos();
                await carregarListaAdmin();
            } else {
                alert("Erro ao publicar aviso. Tente novamente.");
            }
        } catch (e) {
            alert("Erro de conexão ao salvar aviso.");
        }
    };

    // Deletar aviso
    async function deletarAviso(id) {
        try {
            const response = await fetch(`${MEU_BACKEND_URL}/api/avisos/${id}?codigo_acesso=${adminCode}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                await carregarMuralAvisos();
                await carregarListaAdmin();
            } else {
                alert("Erro ao excluir aviso.");
            }
        } catch (e) {
            alert("Erro de conexão ao excluir aviso.");
        }
    }
}

/**
 * 6. MODAL DE CONFIRMAÇÃO CUSTOMIZADO
 */
function mostrarConfirmacao(callback) {
    const confirmModal = document.getElementById('confirm-modal');
    const btnOk = document.getElementById('btn-confirm-ok');
    const btnCancel = document.getElementById('btn-confirm-cancel');
    
    if (!confirmModal || !btnOk || !btnCancel) {
        if (confirm("Tem certeza que deseja remover este aviso?")) callback();
        return;
    }

    confirmModal.style.display = 'flex';

    btnOk.onclick = () => {
        confirmModal.style.display = 'none';
        callback();
    };

    btnCancel.onclick = () => {
        confirmModal.style.display = 'none';
    };
}