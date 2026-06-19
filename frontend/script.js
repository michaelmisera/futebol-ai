const API_URL = "http://127.0.0.1:8000";

async function trocarCampeonato() {
    await carregarTimes();
    await carregarTabela();

    document.getElementById("resultado").innerHTML = "";
}

async function carregarCampeonatos() {
    const resposta = await fetch(`${API_URL}/competitions`);
    const campeonatos = await resposta.json();

    const select = document.getElementById("competition");
    select.innerHTML = "";

    campeonatos.forEach(item => {
        select.innerHTML += `
            <option value="${item.competition}">
                ${item.competition}
            </option>
        `;
    });

    await carregarTimes();
    await carregarTabela();
}

async function carregarTimes() {
    const campeonato = document.getElementById("competition")?.value;

    const resposta = await fetch(
        `${API_URL}/teams?competition=${encodeURIComponent(campeonato)}`
    );

    const times = await resposta.json();

    const homeTeam = document.getElementById("homeTeam");
    const awayTeam = document.getElementById("awayTeam");

    homeTeam.innerHTML = "";
    awayTeam.innerHTML = "";

    times.forEach(time => {
        homeTeam.innerHTML += `<option value="${time.time}">${time.time}</option>`;
        awayTeam.innerHTML += `<option value="${time.time}">${time.time}</option>`;
    });

    await carregarTabela();
}

async function carregarTabela() {
    const campeonato = document.getElementById("competition")?.value;

    const resposta = await fetch(
        `${API_URL}/table?competition=${encodeURIComponent(campeonato)}`
    );

    const tabela = await resposta.json();

    const tbody = document.getElementById("tabela");
    tbody.innerHTML = "";

    tabela.slice(0, 20).forEach(time => {
        tbody.innerHTML += `
            <tr>
                <td>${time.posicao}</td>
                <td>${time.time}</td>
                <td>${time.pontos}</td>
                <td>${time.saldo_gols}</td>
            </tr>
        `;
    });
}

async function predictMatch() {

    const home = document.getElementById("homeTeam").value;
    const away = document.getElementById("awayTeam").value;
    const campeonato = document.getElementById("competition").value;

    if (home === away) {
        alert("Escolha times diferentes.");
        return;
    }

    const resposta = await fetch(
        `${API_URL}/predict-probability?home_team=${encodeURIComponent(home)}&away_team=${encodeURIComponent(away)}&competition=${encodeURIComponent(campeonato)}`
    );

    const dados = await resposta.json();
    document.getElementById("resultado").innerHTML = `
        <h2>${dados.casa} x ${dados.fora}</h2>

        <h3>Probabilidades</h3>

        <p>🏠 Vitória ${dados.casa}: <b>${dados.probabilidades.vitoria_casa}%</b></p>
        <progress max="100" value="${dados.probabilidades.vitoria_casa}"></progress>

        <p>🤝 Empate: <b>${dados.probabilidades.empate}%</b></p>
        <progress max="100" value="${dados.probabilidades.empate}"></progress>

        <p>🚩 Vitória ${dados.fora}: <b>${dados.probabilidades.vitoria_fora}%</b></p>
        <progress max="100" value="${dados.probabilidades.vitoria_fora}"></progress>

        <hr>

        <h3>Placar mais provável</h3>
        <h2>${dados.placar_mais_provavel.placar_mais_provavel}</h2>
        <p>Probabilidade: ${dados.placar_mais_provavel.probabilidade}%</p>
    `;
}

async function atualizarDados() {
    const resultado = document.getElementById("resultado");
    resultado.innerHTML = "Atualizando dados...";

    const resposta = await fetch(`${API_URL}/update-data`);
    const dados = await resposta.json();

    resultado.innerHTML = `Dados atualizados: ${dados.total_jogos} jogos carregados.`;

    await carregarCampeonatos();
}

carregarCampeonatos();