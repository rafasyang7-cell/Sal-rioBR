/**
 * SalárioBR - Sistema Completo
 */

const BANCO_DADOS = {
    regioes: {
        norte: { nome: "Norte", base: 2900, idIBGE: 1 },
        nordeste: { nome: "Nordeste", base: 2750, idIBGE: 2 },
        sudeste: { nome: "Sudeste", base: 4300, idIBGE: 3 },
        sul: { nome: "Sul", base: 3950, idIBGE: 4 },
        centro_oeste: { nome: "Centro-Oeste", base: 3400, idIBGE: 5 }
    }
};

let PROFISSOES = [];

const inputProfissao = document.getElementById('input-profissao');
const listaProfissoes = document.getElementById('lista-profissoes');
const selectRegiao = document.getElementById('select-regiao');
const inputCidade = document.getElementById('input-cidade');
const listaCidades = document.getElementById('lista-cidades');

const displayPiso = document.getElementById('piso');
const displayMedia = document.getElementById('media');
const displayTeto = document.getElementById('teto');
const labelMedia = document.getElementById('label-media');

/**
 * Carrega profissões externas
 */
async function carregarProfissoes() {
    try {
        const response = await fetch('dados/profissoes.json');
        PROFISSOES = await response.json();
    } catch (error) {
        console.error("Erro ao carregar profissões:", error);
    }
}

/**
 * Inicialização
 */
async function inicializarSistema() {
    await carregarProfissoes();

    selectRegiao.innerHTML = '<option value="">Selecione...</option>';

    for (let key in BANCO_DADOS.regioes) {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = BANCO_DADOS.regioes[key].nome;
        selectRegiao.appendChild(option);
    }
}

/**
 * AUTOCOMPLETE PROFISSÕES
 */
inputProfissao.addEventListener('input', function () {
    const termo = this.value.toLowerCase();

    listaProfissoes.innerHTML = "";

    if (!termo) {
        listaProfissoes.style.display = "none";
        return;
    }

    const resultados = PROFISSOES
        .filter(p => p.nome.toLowerCase().includes(termo))
        .slice(0, 50);

    resultados.forEach(prof => {
        const item = document.createElement('div');
        item.textContent = prof.nome;

        item.addEventListener('click', () => {
            inputProfissao.value = prof.nome;
            listaProfissoes.innerHTML = "";
            listaProfissoes.style.display = "none";
            calcularSalario();
        });

        listaProfissoes.appendChild(item);
    });

    listaProfissoes.style.display = resultados.length ? "block" : "none";
});

/**
 * Fecha lista ao clicar fora
 */
document.addEventListener('click', function (e) {
    if (!e.target.closest('.autocomplete-wrapper')) {
        listaProfissoes.style.display = "none";
    }
});

/**
 * Carrega cidades IBGE
 */
selectRegiao.addEventListener('change', async function () {
    const regiaoKey = this.value;

    listaCidades.innerHTML = "";
    inputCidade.value = "";

    if (regiaoKey) {
        inputCidade.disabled = false;
        inputCidade.placeholder = "Carregando cidades...";

        const idRegiao = BANCO_DADOS.regioes[regiaoKey].idIBGE;

        try {
            const response = await fetch(
                `https://servicodados.ibge.gov.br/api/v1/localidades/regioes/${idRegiao}/municipios`
            );

            const cidades = await response.json();

            cidades
                .sort((a, b) => a.nome.localeCompare(b.nome))
                .forEach(cidade => {
                    const option = document.createElement('option');
                    option.value = cidade.nome;
                    listaCidades.appendChild(option);
                });

            inputCidade.placeholder = "Digite ou escolha a cidade...";
        } catch (error) {
            inputCidade.placeholder = "Erro ao carregar cidades";
        }
    } else {
        inputCidade.disabled = true;
        inputCidade.placeholder = "Escolha a região...";
    }

    calcularSalario();
});

/**
 * Cálculo salarial
 */
function calcularSalario() {
    const profDigitada = inputProfissao.value.trim().toLowerCase();
    const regiaoKey = selectRegiao.value;
    const cidadeDigitada = inputCidade.value.trim();

    const profissao = PROFISSOES.find(
        p => p.nome.toLowerCase() === profDigitada
    );

    if (profissao && regiaoKey && cidadeDigitada) {
        const base = BANCO_DADOS.regioes[regiaoKey].base;

        const media = base * profissao.peso;
        const piso = media * 0.72;
        const teto = media * 1.95;

        exibirResultados(piso, media, teto, `${profissao.nome} em ${cidadeDigitada}`);
    } else {
        resetarResultados();
    }
}

/**
 * Exibe resultados
 */
function exibirResultados(piso, media, teto, descricao) {
    const formatador = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });

    displayPiso.innerText = formatador.format(piso);
    displayMedia.innerText = formatador.format(media);
    displayTeto.innerText = formatador.format(teto);
    labelMedia.innerText = `Análise baseada para: ${descricao}`;
}

/**
 * Reset
 */
function resetarResultados() {
    displayPiso.innerText = "R$ ---";
    displayMedia.innerText = "R$ ---";
    displayTeto.innerText = "R$ ---";
    labelMedia.innerText = "Preencha todos os campos para consultar";
}

inputCidade.addEventListener('input', calcularSalario);

inicializarSistema();