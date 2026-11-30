const STORAGE_KEY = 'floradesk-inventory-v1';
const CRITICAL_STOCK = 5;
const DEFAULT_CITY = { name: 'Rabat', country: 'Maroc', latitude: 34.0209, longitude: -6.8416 };
let plants = [];
let activeCity = DEFAULT_CITY;
let toastTimer;

const $ = (selector) => document.querySelector(selector);
const money = new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD', maximumFractionDigits: 0 });
const integer = new Intl.NumberFormat('fr-FR');

async function loadInventory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    plants = saved ? JSON.parse(saved) : await fetch('../data/plants.json').then((response) => {
      if (!response.ok) throw new Error('Le fichier de données est introuvable.');
      return response.json();
    });
    if (!Array.isArray(plants)) throw new Error('Format de données incorrect.');
    renderInventory();
  } catch (error) {
    $('#plantGrid').innerHTML = `<p class="load-error">Impossible de charger l’inventaire. Ouvrez ce projet avec un petit serveur local pour charger le fichier JSON.</p>`;
    $('#resultCount').textContent = 'Inventaire indisponible';
    console.error(error);
  }
}

function persistInventory() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plants));
  renderInventory();
}

function renderInventory() {
  const query = $('#searchInput').value.trim().toLocaleLowerCase('fr');
  const category = $('#categoryFilter').value;
  const sort = $('#sortSelect').value;
  const filtered = plants.filter((plant) => {
    const matchesQuery = `${plant.name} ${plant.category}`.toLocaleLowerCase('fr').includes(query);
    return matchesQuery && (category === 'all' || plant.category === category);
  });
  filtered.sort((a, b) => {
    if (sort === 'stockAsc') return Number(a.stock) - Number(b.stock);
    if (sort === 'stockDesc') return Number(b.stock) - Number(a.stock);
    if (sort === 'valueDesc') return Number(b.stock) * Number(b.price) - Number(a.stock) * Number(a.price);
    return a.name.localeCompare(b.name, 'fr');
  });
  $('#plantGrid').innerHTML = filtered.map(plantCard).join('');
  $('#emptyState').hidden = filtered.length !== 0;
  $('#resultCount').textContent = `${filtered.length} plante${filtered.length > 1 ? 's' : ''} affichée${filtered.length > 1 ? 's' : ''} sur ${plants.length}`;
  $('#navCount').textContent = plants.length;
  $('#statRefs').textContent = integer.format(plants.length);
  $('#statQuantity').textContent = integer.format(plants.reduce((sum, plant) => sum + Number(plant.stock || 0), 0));
  $('#statValue').textContent = money.format(plants.reduce((sum, plant) => sum + Number(plant.stock || 0) * Number(plant.price || 0), 0));
}

function plantCard(plant) {
  const critical = Number(plant.stock) <= CRITICAL_STOCK;
  const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  return `<article class="plant-card ${critical ? 'critical' : ''}">
    <div class="plant-visual ${safe(plant.tone || 'green')}"><span class="plant-category">${safe(plant.category)}</span><span class="plant-emoji" aria-hidden="true">${safe(plant.emoji || '🌿')}</span><button class="card-menu" data-edit="${safe(plant.id)}" aria-label="Modifier ${safe(plant.name)}">···</button></div>
    <div class="plant-info"><div class="plant-title-line"><h3>${safe(plant.name)}</h3>${critical ? '<span class="critical-tag">Stock bas</span>' : ''}</div><div class="stock-line"><span>Stock disponible</span><b>${integer.format(Number(plant.stock))} <small>plants</small></b></div><div class="stock-meter"><i style="width:${Math.min(100, Math.max(7, Number(plant.stock) * 1.7))}%"></i></div><div class="plant-meta"><span>${safe(plant.water || 'Modéré')} · arrosage</span><b>${money.format(Number(plant.price))}<small> / plant</small></b></div>
      <div class="card-actions"><button class="edit-button" data-edit="${safe(plant.id)}">Modifier</button><button class="delete-button" data-delete="${safe(plant.id)}" aria-label="Supprimer ${safe(plant.name)}">Supprimer</button></div></div></article>`;
}

function openPlantDialog(plant = null) {
  $('#plantForm').reset();
  $('#plantId').value = plant?.id || '';
  $('#dialogTitle').textContent = plant ? 'Modifier la plante' : 'Ajouter une plante';
  $('#plantName').value = plant?.name || '';
  $('#plantCategory').value = plant?.category || 'Ornementale';
  $('#plantStock').value = plant?.stock ?? 10;
  $('#plantPrice').value = plant?.price ?? 20;
  $('#plantWater').value = plant?.water || 'Modéré';
  $('#plantDialog').showModal();
  $('#plantName').focus();
}

function announce(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}

const weatherLabels = { 0: 'Ciel dégagé', 1: 'Plutôt dégagé', 2: 'Partiellement nuageux', 3: 'Couvert', 45: 'Brouillard', 48: 'Brouillard givrant', 51: 'Bruine légère', 53: 'Bruine', 55: 'Bruine dense', 61: 'Pluie légère', 63: 'Pluie modérée', 65: 'Pluie forte', 71: 'Neige légère', 73: 'Neige', 75: 'Neige forte', 80: 'Averses légères', 81: 'Averses', 82: 'Averses fortes', 95: 'Orage' };
function weatherEmoji(code) {
  if (code === 0) return '☀️';
  if ([1, 2].includes(code)) return '🌤️';
  if ([3, 45, 48].includes(code)) return '☁️';
  if (code >= 51 && code <= 67 || code >= 80 && code <= 82) return '🌧️';
  if (code >= 71 && code <= 77) return '🌨️';
  if (code >= 95) return '⛈️';
  return '⛅';
}

async function loadWeather(city = activeCity) {
  activeCity = city;
  $('#weatherLocation').textContent = `${city.name}, ${city.country}`;
  $('#weatherCity').textContent = city.name;
  $('#forecastDays').innerHTML = '<div class="forecast-loading">Récupération des prévisions…</div>';
  $('#weatherSummary').textContent = 'Mise à jour…';
  try {
    const params = new URLSearchParams({ latitude: city.latitude, longitude: city.longitude, current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m', daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max', timezone: 'auto', forecast_days: '5' });
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    if (!response.ok) throw new Error('Météo indisponible');
    const data = await response.json();
    $('#weatherTemp').innerHTML = `${Math.round(data.current.temperature_2m)}<small>°C</small>`;
    $('#weatherIcon').textContent = weatherEmoji(data.current.weather_code);
    $('#weatherSummary').textContent = weatherLabels[data.current.weather_code] || 'Conditions variables';
    $('#weatherHumidity').textContent = Math.round(data.current.relative_humidity_2m);
    $('#weatherWind').textContent = Math.round(data.current.wind_speed_10m);
    $('#weatherUpdated').textContent = `Ressenti ${Math.round(data.current.apparent_temperature)}° · Actualisé maintenant`;
    $('#forecastDays').innerHTML = data.daily.time.map((date, index) => {
      const day = index === 0 ? 'Aujourd’hui' : new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
      const condition = weatherLabels[data.daily.weather_code[index]] || 'Variable';
      return `<div class="forecast-day ${index === 0 ? 'today' : ''}"><span>${day}</span><b>${weatherEmoji(data.daily.weather_code[index])}</b><strong>${Math.round(data.daily.temperature_2m_max[index])}° <small>/ ${Math.round(data.daily.temperature_2m_min[index])}°</small></strong><small class="rain-chance">☂ ${data.daily.precipitation_probability_max[index] ?? 0}%</small><span class="forecast-hint">${condition}</span></div>`;
    }).join('');
    updateWeatherAdvice(data.current, data.daily);
  } catch (error) {
    $('#weatherSummary').textContent = 'Météo momentanément indisponible';
    $('#forecastDays').innerHTML = '<div class="weather-error">Vérifiez votre connexion puis réessayez. La météo nécessite un accès Internet.</div>';
    console.warn(error);
  }
}

function updateWeatherAdvice(current, daily) {
  const rain = Number(daily.precipitation_probability_max[0] || 0);
  let advice = 'Vérifiez l’humidité du substrat avant d’arroser et adaptez la quantité aux besoins de chaque variété.';
  if (rain >= 60) advice = `Pluie probable aujourd’hui (${rain} %). Réduisez l’arrosage extérieur et vérifiez le drainage des pots.`;
  else if (Number(current.temperature_2m) >= 28) advice = 'Températures élevées : privilégiez un arrosage tôt le matin et surveillez les jeunes plants.';
  else if (Number(current.wind_speed_10m) >= 30) advice = 'Vent soutenu : vérifiez les tuteurs et évitez les apports d’eau qui s’évaporeraient rapidement.';
  $('#weatherTip').innerHTML = `<span>✳</span><p><b>Conseil météo</b><br>${advice}</p>`;
}

async function searchCity(name) {
  const params = new URLSearchParams({ name, count: '8', language: 'fr', format: 'json' });
  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
  if (!response.ok) throw new Error('Recherche de ville indisponible');
  const { results = [] } = await response.json();
  if (!results.length) throw new Error('Aucune ville trouvée. Essayez un autre nom.');
  const city = results[0];
  await loadWeather({ name: city.name, country: city.country || 'Lieu sélectionné', latitude: city.latitude, longitude: city.longitude });
}

function exportCsv() {
  const rows = [['Nom', 'Catégorie', 'Stock (plants)', 'Prix unitaire (MAD)', 'Valeur du stock (MAD)', 'Arrosage'], ...plants.map((p) => [p.name, p.category, p.stock, p.price, Number(p.stock) * Number(p.price), p.water])];
  const csv = '\ufeff' + rows.map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(';')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.download = 'inventaire-floradesk.csv';
  link.click();
  URL.revokeObjectURL(link.href);
  announce('Inventaire exporté en CSV.');
}

function initialize() {
  const today = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  $('#todayLabel').textContent = today;
  $('#welcomeDate').textContent = today.toLocaleUpperCase('fr-FR') + ' · PÉPINIÈRE FLORADESK';
  loadInventory();
  loadWeather();
  $('#addPlant').addEventListener('click', () => openPlantDialog());
  $('#closeDialog').addEventListener('click', () => $('#plantDialog').close());
  $('#cancelDialog').addEventListener('click', () => $('#plantDialog').close());
  $('#plantDialog').addEventListener('click', (event) => { if (event.target === $('#plantDialog')) $('#plantDialog').close(); });
  $('#plantForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const id = $('#plantId').value;
    const existing = plants.find((plant) => plant.id === id);
    const plant = { id: id || `pl-${Date.now()}`, name: $('#plantName').value.trim(), category: $('#plantCategory').value, stock: Number($('#plantStock').value), price: Number($('#plantPrice').value), water: $('#plantWater').value, emoji: existing?.emoji || '🌿', tone: existing?.tone || 'green' };
    plants = id ? plants.map((item) => item.id === id ? plant : item) : [plant, ...plants];
    persistInventory();
    $('#plantDialog').close();
    announce(id ? 'Plante mise à jour.' : 'Plante ajoutée à l’inventaire.');
  });
  $('#plantGrid').addEventListener('click', (event) => {
    const editId = event.target.closest('[data-edit]')?.dataset.edit;
    const deleteId = event.target.closest('[data-delete]')?.dataset.delete;
    if (editId) openPlantDialog(plants.find((plant) => plant.id === editId));
    if (deleteId) {
      const target = plants.find((plant) => plant.id === deleteId);
      if (target && window.confirm(`Supprimer ${target.name} de l’inventaire ?`)) {
        plants = plants.filter((plant) => plant.id !== deleteId);
        persistInventory();
        announce('Plante supprimée.');
      }
    }
  });
  $('#searchInput').addEventListener('input', renderInventory);
  $('#categoryFilter').addEventListener('change', renderInventory);
  $('#sortSelect').addEventListener('change', renderInventory);
  $('#exportCsv').addEventListener('click', exportCsv);
  $('#refreshWeather').addEventListener('click', () => loadWeather());
  $('#cityForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const query = $('#cityInput').value.trim();
    if (!query) return;
    try { await searchCity(query); $('#cityInput').value = ''; }
    catch (error) { announce(error.message); }
  });
}

document.addEventListener('DOMContentLoaded', initialize);
