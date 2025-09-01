const readline = require('readline');
const fs = require('fs');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function ask(question) {
    return new Promise((resolve) => rl.question(question, (answer) => resolve(answer.trim())));
}

function close() {
    rl.close();
}

const filePath = './chamados.json';
const historyPath = './historico.json';

let file = fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath)) : [];
let history = fs.existsSync(historyPath) ? JSON.parse(fs.readFileSync(historyPath)) : [];

async function Menu() {
    console.log('\n=== Menu ===');
    console.log('1. Abrir chamado');
    console.log('2. Listar chamados abertos');
    console.log('3. Fechar chamado');
    console.log('4. Ver histórico de chamados fechados');
    console.log('5. Sair');

    const choice = await ask('Escolha uma opção: ');

    switch (choice) {
        case '1':
            await openTicket();
            break;
        case '2':
            await viewTickets();
            break;
        case '3':
            await attendNextTicket();
            break;
        case '4':
            showHistory();
            break;
        case '5':
            SaveData();
            close();
            return;
        default:
            console.log('Opção inválida!');
    }
    Menu();
}

async function openTicket() {
    const name = await ask('Digite seu nome: ');
    const descricao = await ask('Descreva o problema: ');
    const prioridadeNum = await ask('Qual a prioridade? (1- Baixa, 2- Média, 3- Alta): ');

    let prioridade;
    if (prioridadeNum === '1') prioridade = 'Baixa';
    else if (prioridadeNum === '2') prioridade = 'Média';
    else if (prioridadeNum === '3') prioridade = 'Alta';
    else prioridade = 'Baixa';

    const ticket = {
        id: Date.now(),
        name,
        descricao,
        prioridade,
        data: new Date().toLocaleString(),
    };

    file.push(ticket);
    SaveData(); // Salva imediatamente ao abrir chamado
    console.log('Chamado aberto com sucesso!');
}

async function viewTickets() {
    if (file.length === 0) {
        console.log('Nenhum chamado aberto.');
        return;
    }
    console.log('\n=== Chamados Abertos ===');
    file.forEach((t, i) => {
        console.log(`${i + 1}. ${t.name} - Problema: ${t.descricao} - Prioridade: ${t.prioridade} - Data: ${t.data}`);
    });
}

async function attendNextTicket() {
    if (file.length === 0) {
        console.log('Nenhum chamado aberto para atendimento.');
        return;
    }

    const prioridade = { 'Alta': 1, 'Média': 2, 'Baixa': 3 };
    let idx = 0;
    for (let i = 1; i < file.length; i++) {
        if (prioridade[file[i].prioridade] < prioridade[file[idx].prioridade]) {
            idx = i;
        }
    }

    const chamado = file.splice(idx, 1)[0];

    console.log(`Atendendo chamado de ${chamado.name} - Problema: ${chamado.descricao} - Prioridade: ${chamado.prioridade}`);
    const contatado = await ask('O problema foi resolvido? (s/n): ');
    const resolvido = await ask('Foi resolvido? (s/n): ');
    const observacao = await ask('Alguma observação? : ');

    if (resolvido.toLowerCase() === 's') {
        history.push({
            ...chamado,
            contatado: contatado.toLowerCase() === 's',
            resolvido: true,
            observacao,
            dataFechamento: new Date().toLocaleString()
        });
        console.log('Chamado fechado e adicionado ao histórico.');
    } else {
        console.log('Chamado não foi resolvido e permanece na fila.');
        chamado.reabertoEm = new Date().toLocaleString();
        file.push(chamado);
    }

    SaveData();
}

function showHistory() {
    if (history.length === 0) {
        console.log('Nenhum chamado no histórico.');
        return;
    }

    console.log('\n=== Histórico de Chamados Fechados ===');
    history.forEach((h, i) => {
        console.log(`${i + 1}. ${h.name} - Problema: ${h.descricao} - Prioridade: ${h.prioridade} - Contatado: ${h.contatado ? 'Sim' : 'Não'} - Resolvido: ${h.resolvido ? 'Sim' : 'Não'} - Observação: ${h.observacao} - Data Fechamento: ${h.dataFechamento}`);
    });
}

function SaveData() {
    fs.writeFileSync(filePath, JSON.stringify(file, null, 2));
    fs.writeFileSync(historyPath, JSON.stringify(history, null, 2));
}

Menu();