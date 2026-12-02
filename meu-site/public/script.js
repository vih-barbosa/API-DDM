
// =====================================
// MUNDO GLOBAL
// API DE PAÍSES + ASSISTENTE EDUCATIVO
// =====================================


// =====================================
// PÁGINA 1 - ELEMENTOS
// =====================================

const listaPaises = document.getElementById("lista-paises");
const statusPaises = document.getElementById("status-paises");
const pesquisaPais = document.getElementById("pesquisa-pais");
const filtroRegiao = document.getElementById("filtro-regiao");

const modalPais = document.getElementById("modal-pais");
const detalhesPais = document.getElementById("detalhes-pais");
const fecharModal = document.getElementById("fechar-modal");

let todosOsPaises = [];

const nomesRegioes = {
    Africa: "África",
    Americas: "Américas",
    Asia: "Ásia",
    Europe: "Europa",
    Oceania: "Oceania",
    Polar: "Região Polar"
};


// =====================================
// FUNÇÃO PARA EVITAR HTML INDESEJADO
// =====================================

function escaparHTML(valor) {
    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


// =====================================
// CARREGAR PAÍSES DA API
// =====================================

async function carregarPaises() {

    if (!listaPaises) return;

    try {

        statusPaises.textContent = "Carregando países...";

        const resposta = await fetch(
            "https://countries.dev/countries?fields=name,alpha2Code,flag,flags,capital,region,subregion,population,area&sort=name"
        );

        if (!resposta.ok) {
            throw new Error("Erro ao consultar a API.");
        }

        todosOsPaises = await resposta.json();

        if (!Array.isArray(todosOsPaises)) {
            throw new Error("Formato de resposta inválido.");
        }

        preencherRegioes();

        mostrarPaises(todosOsPaises);

        statusPaises.textContent =
            `${todosOsPaises.length} países e territórios encontrados.`;

    } catch (erro) {

        console.error("Erro ao carregar países:", erro);

        statusPaises.textContent =
            "Não foi possível carregar os países. Verifique sua conexão e tente novamente.";

    }
}


// =====================================
// PREENCHER FILTRO DE REGIÕES
// =====================================

function preencherRegioes() {

    if (!filtroRegiao) return;

    filtroRegiao.innerHTML =
        '<option value="">Todos os continentes</option>';

    const regioes = [
        ...new Set(
            todosOsPaises
                .map(pais => pais.region)
                .filter(Boolean)
        )
    ].sort();

    regioes.forEach(regiao => {

        const opcao = document.createElement("option");

        opcao.value = regiao;
        opcao.textContent =
            nomesRegioes[regiao] || regiao;

        filtroRegiao.appendChild(opcao);

    });

}


// =====================================
// MOSTRAR BANDEIRA
// =====================================

function criarBandeira(pais) {

    const bandeira = document.createElement("div");

    bandeira.className = "bandeira";

    const imagem = document.createElement("img");

    imagem.className = "imagem-bandeira";

    imagem.alt = `Bandeira de ${pais.name}`;

    // Utiliza a imagem fornecida pela API.
    const urlImagem =
        pais.flags?.png || pais.flags?.svg;

    if (urlImagem) {

        imagem.src = urlImagem;

        imagem.onerror = function() {

            bandeira.innerHTML = "";

            bandeira.textContent =
                pais.flag || "🌍";

        };

    } else {

        bandeira.textContent =
            pais.flag || "🌍";

        return bandeira;

    }

    bandeira.appendChild(imagem);

    return bandeira;

}


// =====================================
// MOSTRAR CARTÕES DOS PAÍSES
// =====================================

function mostrarPaises(paises) {

    if (!listaPaises) return;

    listaPaises.innerHTML = "";

    if (paises.length === 0) {

        listaPaises.textContent =
            "Nenhum país encontrado.";

        return;

    }

    paises.forEach(pais => {

        const card = document.createElement("article");

        card.className = "card-pais";

        // Bandeira
        const bandeira = criarBandeira(pais);

        // Nome
        const nome = document.createElement("h3");

        nome.textContent = pais.name;

        // Capital
        const capital = document.createElement("p");

        capital.textContent =
            `Capital: ${pais.capital || "Não informada"}`;

        // Continente
        const continente = document.createElement("p");

        continente.textContent =
            `Continente: ${
                nomesRegioes[pais.region] ||
                pais.region ||
                "Não informado"
            }`;

        // Região
        const regiao = document.createElement("p");

        regiao.textContent =
            `Região: ${pais.subregion || "Não informada"}`;

        // População
        const populacao = document.createElement("p");

        populacao.textContent =
            `População: ${
                pais.population != null
                    ? Number(pais.population).toLocaleString("pt-BR")
                    : "Não informada"
            }`;

        // Área
        const area = document.createElement("p");

        area.textContent =
            `Área: ${
                pais.area != null
                    ? Number(pais.area).toLocaleString("pt-BR") + " km²"
                    : "Não informada"
            }`;

        // Botão de detalhes
        const botao = document.createElement("button");

        botao.textContent = "Ver detalhes";

        botao.className = "botao-detalhes";

        botao.dataset.codigo = pais.alpha2Code || "";

        botao.disabled = !pais.alpha2Code;

        // Adicionar elementos ao cartão
        card.append(
            bandeira,
            nome,
            capital,
            continente,
            regiao,
            populacao,
            area,
            botao
        );

        listaPaises.appendChild(card);

    });

}


// =====================================
// PESQUISAR E FILTRAR PAÍSES
// =====================================

function filtrarPaises() {

    if (!pesquisaPais || !filtroRegiao) return;

    const texto =
        pesquisaPais.value.toLowerCase().trim();

    const regiaoSelecionada =
        filtroRegiao.value;

    const filtrados = todosOsPaises.filter(pais => {

        const nomePais =
            pais.name.toLowerCase();

        const correspondeNome =
            nomePais.includes(texto);

        const correspondeRegiao =
            !regiaoSelecionada ||
            pais.region === regiaoSelecionada;

        return correspondeNome && correspondeRegiao;

    });

    mostrarPaises(filtrados);

    statusPaises.textContent =
        `${filtrados.length} resultado(s) encontrado(s).`;

}


// Eventos da pesquisa

if (pesquisaPais) {

    pesquisaPais.addEventListener(
        "input",
        filtrarPaises
    );

}

if (filtroRegiao) {

    filtroRegiao.addEventListener(
        "change",
        filtrarPaises
    );

}


// =====================================
// DETALHES DOS PAÍSES
// =====================================

async function abrirDetalhes(codigo) {

    if (!modalPais || !detalhesPais) return;

    modalPais.style.display = "flex";

    detalhesPais.textContent =
        "Carregando informações do país...";

    try {

        const resposta = await fetch(
            `https://countries.dev/alpha/${encodeURIComponent(codigo)}?full=true`
        );

        if (!resposta.ok) {
            throw new Error("País não encontrado.");
        }

        const pais = await resposta.json();

        // Moedas
        const moeda = pais.currencies?.map(item => {

            return `${item.name} (${item.code}) ${item.symbol || ""}`;

        }).join(", ") || "Não informada";

        // Idiomas
        const idiomas = pais.languages?.map(item => {

            return item.name;

        }).join(", ") || "Não informados";

        // Países vizinhos
        const fronteiras =
            pais.borders?.join(", ") ||
            "Não possui ou não informado";

        // Fusos horários
        const fusos =
            pais.timezones?.join(", ") ||
            "Não informados";

        // Coordenadas
        const coordenadas = pais.latlng;

        let mapa = "<p>Localização não disponível.</p>";

        if (
            Array.isArray(coordenadas) &&
            coordenadas.length >= 2
        ) {

            const latitude = Number(coordenadas[0]);

            const longitude = Number(coordenadas[1]);

            if (
                Number.isFinite(latitude) &&
                Number.isFinite(longitude)
            ) {

                const margem = 2;

                const bbox = [
                    longitude - margem,
                    latitude - margem,
                    longitude + margem,
                    latitude + margem
                ].join(",");

                mapa = `
                    <iframe
                        class="mapa-pais"
                        src="https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude},${longitude}"
                        title="Mapa de ${escaparHTML(pais.name)}"
                        loading="lazy">
                    </iframe>

                    <a
                        href="https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=5/${latitude}/${longitude}"
                        target="_blank"
                        rel="noopener noreferrer">
                        Abrir mapa completo
                    </a>
                `;

            }

        }

        // Bandeira nos detalhes
        let imagemBandeira = "";

        if (pais.flags?.png || pais.flags?.svg) {

            imagemBandeira = `
                <img
                    src="${escaparHTML(pais.flags.png || pais.flags.svg)}"
                    alt="Bandeira de ${escaparHTML(pais.name)}"
                    class="imagem-bandeira">
            `;

        } else {

            imagemBandeira =
                `<span>${escaparHTML(pais.flag || "🌍")}</span>`;

        }

        // Mostrar informações
        detalhesPais.innerHTML = `

            <div class="detalhe-cabecalho">

                ${imagemBandeira}

                <h2>${escaparHTML(pais.name)}</h2>

                <p>${escaparHTML(pais.nativeName || pais.name)}</p>

            </div>

            <div class="informacoes-pais">

                <p>
                    <strong>Capital:</strong>
                    ${escaparHTML(pais.capital || "Não informada")}
                </p>

                <p>
                    <strong>Continente:</strong>
                    ${escaparHTML(
                        nomesRegioes[pais.region] ||
                        pais.region ||
                        "Não informado"
                    )}
                </p>

                <p>
                    <strong>Região:</strong>
                    ${escaparHTML(pais.subregion || "Não informada")}
                </p>

                <p>
                    <strong>População:</strong>
                    ${
                        pais.population != null
                            ? Number(pais.population).toLocaleString("pt-BR")
                            : "Não informada"
                    }
                </p>

                <p>
                    <strong>Área:</strong>
                    ${
                        pais.area != null
                            ? Number(pais.area).toLocaleString("pt-BR") + " km²"
                            : "Não informada"
                    }
                </p>

                <p>
                    <strong>Moeda:</strong>
                    ${escaparHTML(moeda)}
                </p>

                <p>
                    <strong>Idiomas:</strong>
                    ${escaparHTML(idiomas)}
                </p>

                <p>
                    <strong>Fusos horários:</strong>
                    ${escaparHTML(fusos)}
                </p>

                <p>
                    <strong>Países vizinhos:</strong>
                    ${escaparHTML(fronteiras)}
                </p>

                <p>
                    <strong>Densidade populacional:</strong>
                    ${
                        pais.populationDensity != null
                            ? Number(pais.populationDensity).toLocaleString("pt-BR") + " hab./km²"
                            : "Não informada"
                    }
                </p>

            </div>

            <h3>Localização geográfica 🌍</h3>

            ${mapa}

        `;

    } catch (erro) {

        console.error("Erro nos detalhes:", erro);

        detalhesPais.textContent =
            "Não foi possível carregar os detalhes deste país.";

    }

}


// Evento dos botões de detalhes

if (listaPaises) {

    listaPaises.addEventListener("click", function(event) {

        const botao =
            event.target.closest(".botao-detalhes");

        if (!botao) return;

        const codigo = botao.dataset.codigo;

        if (codigo) {
            abrirDetalhes(codigo);
        }

    });

}


// =====================================
// FECHAR MODAL
// =====================================

if (fecharModal) {

    fecharModal.addEventListener("click", function() {

        modalPais.style.display = "none";

    });

}

if (modalPais) {

    modalPais.addEventListener("click", function(event) {

        if (event.target === modalPais) {

            modalPais.style.display = "none";

        }

    });

}


// =====================================
// PÁGINA 3 - ASSISTENTE EDUCATIVO
// =====================================

const formulario = document.getElementById("chat-form");

const mensagens = document.getElementById("mensagens");

const pergunta = document.getElementById("pergunta");

const limparChat = document.getElementById("limpar-chat");


// =====================================
// NORMALIZAR TEXTO
// =====================================

function normalizarTexto(texto) {

    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

}


// =====================================
// RESPOSTAS DO ASSISTENTE
// =====================================

function responderPergunta(texto) {

    const perguntaNormalizada =
        normalizarTexto(texto);

    if (perguntaNormalizada.includes("brasil")) {

        return "O Brasil está localizado na América do Sul. Sua capital é Brasília. O país possui 26 estados e o Distrito Federal.";

    }

    if (perguntaNormalizada.includes("continente")) {

        return "Os continentes são grandes divisões territoriais do planeta. São eles: África, América, Antártida, Ásia, Europa e Oceania.";

    }

    if (perguntaNormalizada.includes("geopolitica")) {

        return "Geopolítica é o estudo das relações entre poder, território, economia, política e interesses dos países.";

    }

    if (perguntaNormalizada.includes("globalizacao")) {

        return "Globalização é o processo de integração entre diferentes países por meio do comércio, da tecnologia, da cultura e da comunicação.";

    }

    if (perguntaNormalizada.includes("onu")) {

        return "A Organização das Nações Unidas (ONU) foi criada em 1945. Ela busca promover a paz, a segurança, os direitos humanos e a cooperação internacional.";

    }

    if (perguntaNormalizada.includes("capital")) {

        return "A capital é a cidade que concentra a sede do governo de um país. Por exemplo, a capital do Brasil é Brasília.";

    }

    if (
        perguntaNormalizada.includes("populacao") ||
        perguntaNormalizada.includes("habitantes")
    ) {

        return "População é o conjunto de pessoas que vivem em determinado território. Na página Países, você pode consultar a população de diferentes países.";

    }

    if (
        perguntaNormalizada.includes("asia") ||
        perguntaNormalizada.includes("africa") ||
        perguntaNormalizada.includes("europa") ||
        perguntaNormalizada.includes("oceania") ||
        perguntaNormalizada.includes("america")
    ) {

        return "Cada continente apresenta características naturais, históricas, econômicas e culturais próprias. Você pode explorar os países de cada região na página inicial.";

    }

    if (
        perguntaNormalizada.includes("economia") ||
        perguntaNormalizada.includes("comercio")
    ) {

        return "A economia mundial envolve a produção, a circulação e o consumo de bens e serviços. O comércio internacional conecta países e influencia suas relações.";

    }

    if (
        perguntaNormalizada.includes("clima") ||
        perguntaNormalizada.includes("mudancas climaticas")
    ) {

        return "As mudanças climáticas são alterações de longo prazo nos padrões do clima. Elas podem afetar ecossistemas, agricultura, cidades e populações.";

    }

    if (
        perguntaNormalizada.includes("guerra") ||
        perguntaNormalizada.includes("conflito")
    ) {

        return "Conflitos internacionais podem envolver disputas territoriais, interesses políticos, econômicos e históricos. A diplomacia e a cooperação são caminhos importantes para buscar soluções pacíficas.";

    }

    if (
        perguntaNormalizada.includes("ola") ||
        perguntaNormalizada.includes("oi") ||
        perguntaNormalizada.includes("bom dia")
    ) {

        return "Olá! Que bom ter você por aqui! Pode perguntar sobre países, continentes, geografia e geopolítica. 🌎";

    }

    if (
        perguntaNormalizada.includes("obrigado") ||
        perguntaNormalizada.includes("obrigada")
    ) {

        return "Por nada! Continue explorando o Mundo Global e aprendendo sobre nosso planeta! 🌎";

    }

    return "Ainda não tenho uma resposta programada para essa pergunta. Experimente perguntar sobre Brasil, continentes, geopolítica, globalização, ONU, economia ou mudanças climáticas.";

}


// =====================================
// ADICIONAR MENSAGENS NO CHAT
// =====================================

function adicionarMensagem(texto, tipo) {

    if (!mensagens) return;

    const mensagem = document.createElement("p");

    mensagem.className = tipo;

    mensagem.textContent = texto;

    mensagens.appendChild(mensagem);

    mensagens.scrollTop = mensagens.scrollHeight;

}


// =====================================
// ENVIAR PERGUNTA
// =====================================

if (formulario) {

    formulario.addEventListener("submit", function(event) {

        event.preventDefault();

        const texto = pergunta.value.trim();

        if (!texto) return;

        adicionarMensagem(texto, "usuario");

        const resposta =
            responderPergunta(texto);

        adicionarMensagem(resposta, "bot");

        pergunta.value = "";

        pergunta.focus();

    });

}


// =====================================
// LIMPAR CONVERSA
// =====================================

if (limparChat) {

    limparChat.addEventListener("click", function() {

        if (!mensagens) return;

        mensagens.innerHTML = "";

        adicionarMensagem(
            "Conversa limpa! Olá novamente. O que você gostaria de aprender?",
            "bot"
        );

    });

}


// =====================================
// INICIALIZAÇÃO
// =====================================

carregarPaises();
