const STORAGE_KEY = "sensores_iot_sentinel";

const nomeSensor = document.getElementById("nomeSensor");
const tipoSensor = document.getElementById("tipoSensor");
const valorSensor = document.getElementById("valorSensor");
const btnAdicionar = document.getElementById("btnAdicionar");

const previewNome = document.getElementById("previewNome");
const cardsSensores = document.getElementById("cardsSensores");
const contadorSensores = document.getElementById("contadorSensores");
const statusGeral = document.getElementById("statusGeral");

let sensores = carregarSensores();

class Sensor {
    constructor(nome, tipo, valor) {
        this.nome = nome.trim().toUpperCase();
        this.tipo = tipo.trim().toUpperCase();
        this.valor = Number(valor);
    }

    statusOperacao() {
        if (this.tipo === "TEMPERATURA" && this.valor > 50) {
            return "CRÍTICO";
        }

        if (this.tipo === "PRESSAO" && this.valor > 100) {
            return "CRÍTICO";
        }

        if (this.tipo === "UMIDADE" && (this.valor < 30 || this.valor > 80)) {
            return "CRÍTICO";
        }

        return "NORMAL";
    }

    unidade() {
        if (this.tipo === "TEMPERATURA") {
            return "°C";
        }

        if (this.tipo === "PRESSAO") {
            return "Bar";
        }

        if (this.tipo === "UMIDADE") {
            return "%";
        }

        return "";
    }

    icone() {
        if (this.tipo === "TEMPERATURA") {
            return "🌡️";
        }

        if (this.tipo === "PRESSAO") {
            return "⚙️";
        }

        if (this.tipo === "UMIDADE") {
            return "💧";
        }

        return "📡";
    }
}

function carregarSensores() {
    const dadosSalvos = localStorage.getItem(STORAGE_KEY);

    if (dadosSalvos) {
        return JSON.parse(dadosSalvos);
    }

    return [
        {
            nome: "TERMOPAR TIPO K - FORNO 01",
            tipo: "TEMPERATURA",
            valor: 450
        },
        {
            nome: "TRANSMISSOR DE PRESSÃO - TUBULAÇÃO A2",
            tipo: "PRESSAO",
            valor: 120
        },
        {
            nome: "HIGRÔMETRO DIGITAL - ALMOXARIFADO",
            tipo: "UMIDADE",
            valor: 25
        },
        {
            nome: "SENSOR TÉRMICO - MOTOR PRINCIPAL",
            tipo: "TEMPERATURA",
            valor: 42
        },
        {
            nome: "SENSOR DE UMIDADE - DEPÓSITO CENTRAL",
            tipo: "UMIDADE",
            valor: 55
        }
    ];
}

function salvarSensores() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sensores));
}

function adicionarSensor() {
    const nome = nomeSensor.value.trim();
    const tipo = tipoSensor.value.trim().toUpperCase();
    const valor = Number(valorSensor.value);

    if (nome === "" || tipo === "" || isNaN(valor)) {
        alert("Preencha todos os campos corretamente.");
        return;
    }

    const novoSensor = new Sensor(nome, tipo, valor);

    sensores.push({
        nome: novoSensor.nome,
        tipo: novoSensor.tipo,
        valor: novoSensor.valor
    });

    salvarSensores();
    atualizarPainel();

    nomeSensor.value = "";
    tipoSensor.value = "";
    valorSensor.value = "";
    previewNome.textContent = "Aguardando nome do sensor...";
}

function renderizarSensores() {
    cardsSensores.innerHTML = "";

    sensores.forEach((sensor) => {
        const sensorObj = new Sensor(sensor.nome, sensor.tipo, sensor.valor);
        const status = sensorObj.statusOperacao();

        const card = document.createElement("article");
        card.className = status === "CRÍTICO" ? "card critico" : "card";

        card.innerHTML = `
            <div class="icone">${sensorObj.icone()}</div>
            <h4>${sensorObj.nome}</h4>
            <p>${sensorObj.tipo}</p>
            <div class="valor">
                ${sensorObj.valor} <span>${sensorObj.unidade()}</span>
            </div>
            <span class="status ${status === "CRÍTICO" ? "critico-texto" : "normal"}">
                ${status}
            </span>
        `;

        cardsSensores.appendChild(card);
    });

    contadorSensores.textContent = `${sensores.length} sensores cadastrados`;
}

function calcularMedia(tipo) {
    const sensoresFiltrados = sensores.filter((sensor) => {
        return sensor.tipo === tipo;
    });

    if (sensoresFiltrados.length === 0) {
        return 0;
    }

    const soma = sensoresFiltrados.reduce((total, sensor) => {
        return total + Number(sensor.valor);
    }, 0);

    return soma / sensoresFiltrados.length;
}

const graficoMedias = new Chart(document.getElementById("graficoMedias"), {
    type: "bar",
    data: {
        labels: ["Temperatura", "Pressão", "Umidade"],
        datasets: [
            {
                label: "Média operacional",
                data: [0, 0, 0],
                backgroundColor: [
                    "rgba(249, 115, 22, 0.65)",
                    "rgba(14, 165, 233, 0.65)",
                    "rgba(59, 130, 246, 0.65)"
                ],
                borderColor: [
                    "rgba(249, 115, 22, 1)",
                    "rgba(14, 165, 233, 1)",
                    "rgba(59, 130, 246, 1)"
                ],
                borderWidth: 1
            }
        ]
    },
    options: {
        maintainAspectRatio: false,
        responsive: true,
        plugins: {
            legend: {
                labels: {
                    color: "#e5e7eb"
                }
            }
        },
        scales: {
            x: {
                ticks: {
                    color: "#cbd5e1"
                },
                grid: {
                    color: "#1f2937"
                }
            },
            y: {
                ticks: {
                    color: "#cbd5e1"
                },
                grid: {
                    color: "#1f2937"
                },
                beginAtZero: true
            }
        }
    }
});

function atualizarGrafico() {
    const mediaTemperatura = calcularMedia("TEMPERATURA");
    const mediaPressao = calcularMedia("PRESSAO");
    const mediaUmidade = calcularMedia("UMIDADE");

    graficoMedias.data.datasets[0].data = [
        mediaTemperatura,
        mediaPressao,
        mediaUmidade
    ];

    graficoMedias.update();
}

function atualizarStatusGeral() {
    const existeCritico = sensores.some((sensor) => {
        const sensorObj = new Sensor(sensor.nome, sensor.tipo, sensor.valor);
        return sensorObj.statusOperacao() === "CRÍTICO";
    });

    if (existeCritico) {
        statusGeral.textContent = "ALERTA CRÍTICO";
        statusGeral.classList.add("alerta");
    } else {
        statusGeral.textContent = "SISTEMA NORMAL";
        statusGeral.classList.remove("alerta");
    }
}

function atualizarPainel() {
    renderizarSensores();
    atualizarGrafico();
    atualizarStatusGeral();
}

btnAdicionar.onclick = adicionarSensor;

nomeSensor.onkeyup = function () {
    const texto = nomeSensor.value.trim();

    if (texto === "") {
        previewNome.textContent = "Aguardando nome do sensor...";
    } else {
        previewNome.textContent = texto.toUpperCase();
    }
};

nomeSensor.onblur = function () {
    nomeSensor.value = nomeSensor.value.trim();
};

tipoSensor.onblur = function () {
    tipoSensor.value = tipoSensor.value.trim().toUpperCase();
};

valorSensor.onblur = function () {
    valorSensor.value = valorSensor.value.trim();
};

salvarSensores();
atualizarPainel();