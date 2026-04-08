const form = document.getElementById('formulario');
const resultado = document.getElementById('resultado');
const historicoLista = document.getElementById('historico');

const btnLimpar = document.getElementById('limpar');
const btnCSV = document.getElementById('exportarCSV');
const btnPDF = document.getElementById('exportarPDF');

let dadosIMC = JSON.parse(localStorage.getItem('imcHistorico')) || [];

let grafico;

// 🔥 classificação com cor
function getClassificacao(imc) {
  if (imc < 18.5) return { texto: 'Abaixo do peso', cor: '#3498db' };
  if (imc < 24.9) return { texto: 'Peso normal', cor: '#2ecc71' };
  if (imc < 29.9) return { texto: 'Sobrepeso', cor: '#f1c40f' };
  return { texto: 'Obesidade', cor: '#e74c3c' };
}

// Atualiza histórico
function atualizarHistorico() {
  historicoLista.innerHTML = '';

  dadosIMC.forEach(item => {
    const li = document.createElement('li');
    li.innerText = `${item.nome}: ${item.imc} (${item.classificacao})`;
    historicoLista.appendChild(li);
  });
}

// Atualiza gráfico
function atualizarGrafico() {
  const ctx = document.getElementById('graficoIMC').getContext('2d');

  const labels = dadosIMC.map(item => item.nome);
  const valores = dadosIMC.map(item => item.imc);
  const cores = dadosIMC.map(item => item.cor);

  if (grafico) grafico.destroy();

  grafico = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'IMC',
        data: valores,
        backgroundColor: cores
      }]
    },
    options: {
      responsive: true
    }
  });
}

// Evento principal
form.addEventListener('submit', function (e) {
  e.preventDefault();

  limparErros();

  const nomeInput = document.getElementById('nome');
  const alturaInput = document.getElementById('altura');
  const pesoInput = document.getElementById('peso');

  const nome = nomeInput.value.trim();
  const altura = parseFloat(alturaInput.value);
  const peso = parseFloat(pesoInput.value);

  let valid = true;

  if (nome === '') {
    setErro(nomeInput, 'Nome é obrigatório');
    valid = false;
  } else setSucesso(nomeInput);

  if (isNaN(altura) || altura <= 0) {
    setErro(alturaInput, 'Altura inválida');
    valid = false;
  } else setSucesso(alturaInput);

  if (isNaN(peso) || peso <= 0) {
    setErro(pesoInput, 'Peso inválido');
    valid = false;
  } else setSucesso(pesoInput);

  if (valid) {
    const imc = peso / (altura ** 2);
    const dados = getClassificacao(imc);

    resultado.innerText = `Seu IMC é ${imc.toFixed(2)} (${dados.texto})`;
    resultado.style.color = dados.cor;

    const novo = {
      nome,
      imc: parseFloat(imc.toFixed(2)),
      classificacao: dados.texto,
      cor: dados.cor
    };

    dadosIMC.push(novo);
    localStorage.setItem('imcHistorico', JSON.stringify(dadosIMC));

    atualizarHistorico();
    atualizarGrafico();
  }
});

// 🗑️ limpar histórico
btnLimpar.addEventListener('click', () => {
  dadosIMC = [];
  localStorage.removeItem('imcHistorico');
  atualizarHistorico();
  atualizarGrafico();
});

// 📄 exportar CSV
btnCSV.addEventListener('click', () => {
  let csv = 'Nome,IMC,Classificacao\n';

  dadosIMC.forEach(item => {
    csv += `${item.nome},${item.imc},${item.classificacao}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv' });
  const link = document.createElement('a');

  link.href = URL.createObjectURL(blob);
  link.download = 'imc.csv';
  link.click();
});

// 🧾 exportar PDF
btnPDF.addEventListener('click', () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.text('Relatório de IMC', 10, 10);

  let y = 20;

  dadosIMC.forEach(item => {
    doc.text(`${item.nome} - ${item.imc} (${item.classificacao})`, 10, y);
    y += 10;
  });

  doc.save('imc.pdf');
});

// auxiliares
function setErro(input, mensagem) {
  const errorDiv = input.nextElementSibling;
  errorDiv.innerText = mensagem;

  input.classList.add('input-error');
  input.classList.remove('input-success');
}

function setSucesso(input) {
  const errorDiv = input.nextElementSibling;
  errorDiv.innerText = '';

  input.classList.remove('input-error');
  input.classList.add('input-success');
}

function limparErros() {
  document.querySelectorAll('.error-text').forEach(el => el.innerText = '');

  document.querySelectorAll('input').forEach(input => {
    input.classList.remove('input-error', 'input-success');
  });
}

// inicialização
atualizarHistorico();
atualizarGrafico();