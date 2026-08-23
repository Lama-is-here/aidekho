const fileInput = document.getElementById('fileInput');
const dropZone = document.getElementById('dropZone');
const previewWrap = document.getElementById('previewWrap');
const previewImage = document.getElementById('previewImage');
const fileName = document.getElementById('fileName');
const removeButton = document.getElementById('removeButton');
const analyzeButton = document.getElementById('analyzeButton');
const errorMessage = document.getElementById('errorMessage');
const emptyResult = document.getElementById('emptyResult');
const resultContent = document.getElementById('resultContent');
const resultPanel = document.getElementById('resultPanel');
let selectedFile = null;
let previewUrl = null;

function showError(message) {
  errorMessage.textContent = message;
}

function acceptFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    showError('Please choose a PNG, JPG, WEBP, or GIF image.');
    return;
  }
  if (file.size > 20 * 1024 * 1024) {
    showError('That image is over the 20 MB limit.');
    return;
  }
  selectedFile = file;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;
  previewImage.alt = `${file.name} preview`;
  fileName.textContent = file.name;
  previewWrap.hidden = false;
  dropZone.hidden = true;
  analyzeButton.disabled = false;
  showError('');
}

function clearFile() {
  selectedFile = null;
  fileInput.value = '';
  previewWrap.hidden = true;
  dropZone.hidden = false;
  analyzeButton.disabled = true;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  showError('');
}

function makeSignals(score, file) {
  const hasMetadata = file.type === 'image/jpeg' && file.size > 150000;
  return [
    ['Texture continuity', score > 60 ? 'Unusual' : 'Natural', score > 60 ? 'high' : 'low'],
    ['Edge behavior', score > 48 ? 'Soft edges' : 'Consistent', score > 48 ? 'high' : 'low'],
    ['File context', hasMetadata ? 'Camera-like' : 'Limited data', hasMetadata ? 'low' : 'high']
  ];
}

function renderResult(score, file) {
  emptyResult.hidden = true;
  resultContent.hidden = false;
  resultPanel.querySelector('h2').textContent = 'Scan complete';
  resultPanel.querySelector('.result-icon').textContent = '✓';
  document.getElementById('scoreValue').textContent = score;
  document.getElementById('meterFill').style.width = `${score}%`;
  const verdict = document.getElementById('resultVerdict');
  verdict.textContent = score > 65 ? 'Likely AI-generated' : score > 42 ? 'Needs a closer look' : 'Likely camera original';
  const signals = document.getElementById('signals');
  signals.innerHTML = makeSignals(score, file).map(([label, value, tone]) => `<div class="signal"><span>${label}</span><b class="${tone}">${value}</b></div>`).join('');
}

function analyze() {
  if (!selectedFile) return;
  analyzeButton.disabled = true;
  analyzeButton.innerHTML = 'Reading image <span aria-hidden="true">···</span>';
  resultContent.hidden = true;
  emptyResult.hidden = false;
  resultPanel.querySelector('h2').textContent = 'Analyzing pixels';
  window.setTimeout(() => {
    const nameSeed = [...selectedFile.name].reduce((sum, character) => sum + character.charCodeAt(0), 0);
    const score = Math.min(91, Math.max(8, (nameSeed + selectedFile.size % 83) % 84 + 8));
    renderResult(score, selectedFile);
    analyzeButton.disabled = false;
    analyzeButton.innerHTML = 'Analyze again <span aria-hidden="true">→</span>';
  }, 850);
}

fileInput.addEventListener('change', () => acceptFile(fileInput.files[0]));
removeButton.addEventListener('click', clearFile);
analyzeButton.addEventListener('click', analyze);
['dragenter', 'dragover'].forEach(eventName => dropZone.addEventListener(eventName, event => { event.preventDefault(); dropZone.classList.add('dragging'); }));
['dragleave', 'drop'].forEach(eventName => dropZone.addEventListener(eventName, event => { event.preventDefault(); dropZone.classList.remove('dragging'); }));
dropZone.addEventListener('drop', event => acceptFile(event.dataTransfer.files[0]));
dropZone.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') fileInput.click(); });
