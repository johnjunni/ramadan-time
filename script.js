// Ramadan Time - Worldwide + Gulf
const CITIES = [
  { name: "Peshawar", country: "Pakistan", method: 1, group: "pak" },
  { name: "Karachi", country: "Pakistan", method: 1, group: "pak" },
  { name: "Lahore", country: "Pakistan", method: 1, group: "pak" },
  { name: "Islamabad", country: "Pakistan", method: 1, group: "pak" },
  { name: "Quetta", country: "Pakistan", method: 1, group: "pak" },
  { name: "Multan", country: "Pakistan", method: 1, group: "pak" },
  { name: "Hyderabad", country: "Pakistan", method: 1, group: "pak" },
  { name: "Faisalabad", country: "Pakistan", method: 1, group: "pak" },
  { name: "Makkah", country: "Saudi Arabia", method: 4, group: "gulf" },
  { name: "Madinah", country: "Saudi Arabia", method: 4, group: "gulf" },
  { name: "Riyadh", country: "Saudi Arabia", method: 4, group: "gulf" },
  { name: "Jeddah", country: "Saudi Arabia", method: 4, group: "gulf" },
  { name: "Dubai", country: "United Arab Emirates", method: 16, group: "gulf" },
  { name: "Abu Dhabi", country: "United Arab Emirates", method: 16, group: "gulf" },
  { name: "Sharjah", country: "United Arab Emirates", method: 16, group: "gulf" },
  { name: "Doha", country: "Qatar", method: 10, group: "gulf" },
  { name: "Kuwait City", country: "Kuwait", method: 9, group: "gulf" },
  { name: "Muscat", country: "Oman", method: 6, group: "gulf" },
  { name: "Manama", country: "Bahrain", method: 10, group: "gulf" },
  { name: "London", country: "United Kingdom", method: 2, group: "world" },
  { name: "Birmingham", country: "United Kingdom", method: 2, group: "world" },
  { name: "Manchester", country: "United Kingdom", method: 2, group: "world" },
  { name: "New York", country: "United States", method: 2, group: "world" },
  { name: "Houston", country: "United States", method: 2, group: "world" },
  { name: "Toronto", country: "Canada", method: 2, group: "world" },
  { name: "Paris", country: "France", method: 2, group: "world" },
  { name: "Berlin", country: "Germany", method: 2, group: "world" },
];
let current = JSON.parse(localStorage.getItem('ramadan_city') || '{"name":"Peshawar","country":"Pakistan","method":1}');
let sehriDate = null, iftarDate = null;

function buildUI() {
  let sel = document.getElementById('citySelect');
  sel.innerHTML = CITIES.map(c => `<option value="${c.name}" ${c.name === current.name ? 'selected' : ''}>${c.name}, ${c.country}</option>`).join('');
  let mk = (g, id) => { document.getElementById(id).innerHTML = CITIES.filter(c => c.group === g).map(c => `<button onclick="changeCity('${c.name}')" class="${c.name === current.name ? 'active' : ''}">${c.name}</button>`).join(''); };
  mk('pak', 'pakCities'); mk('gulf', 'gulfCities'); mk('world', 'worldCities');
  document.getElementById('aeoCity').innerText = current.name;
  document.getElementById('calCity').innerText = current.name;
}
function changeCity(name) {
  let f = CITIES.find(c => c.name === name) || current;
  current = f; localStorage.setItem('ramadan_city', JSON.stringify(f));
  buildUI(); loadToday(); loadCalendar();
}
async function loadToday() {
  try {
    let url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(current.name)}&country=${encodeURIComponent(current.country)}&method=${current.method}`;
    let r = await fetch(url); let d = await r.json(); let t = d.data.timings;
    let clean = s => s.split(' ')[0];
    let sehri = clean(t.Fajr), iftar = clean(t.Maghrib);
    document.getElementById('sehriTime').innerText = sehri;
    document.getElementById('iftarTime').innerText = iftar;
    document.getElementById('aeoSehri').innerText = sehri;
    document.getElementById('aeoIftar').innerText = iftar;
    document.getElementById('hijriDate').innerText = d.data.date.hijri.day + ' ' + d.data.date.hijri.month.en + ' ' + d.data.date.hijri.year + ' Hijri';
    let hijriDay = parseInt(d.data.date.hijri.day);
    let hijriMonth = d.data.date.hijri.month.number;
    document.getElementById('rozaNo').innerText = hijriMonth === 9 ? 'Roza ' + hijriDay : 'Ramadan Coming Soon';
    // Countdown dates
    let today = new Date();
    let [sh, sm] = sehri.split(':').map(Number);
    let [ih, im] = iftar.split(':').map(Number);
    sehriDate = new Date(today); sehriDate.setHours(sh, sm, 0, 0);
    iftarDate = new Date(today); iftarDate.setHours(ih, im, 0, 0);
    document.getElementById('liveStatus').innerText = '✓ Live Times Updated - ' + current.name + ', ' + current.country;
  } catch (e) { document.getElementById('liveStatus').innerText = 'Could not load API - Check Internet'; }
}
async function loadCalendar() {
  try {
    let url = `https://api.aladhan.com/v1/calendarByCity/1448/9?city=${encodeURIComponent(current.name)}&country=${encodeURIComponent(current.country)}&method=${current.method}`;
    let r = await fetch(url); let d = await r.json();
    let todayHijri = new Date().getDate();
    let html = d.data.slice(0, 30).map((day, i) => {
      let isToday = parseInt(day.date.hijri.day) === parseInt(document.getElementById('hijriDate').innerText.split(' ')[0] || 0);
      return `<tr class="${isToday ? 'today' : ''}"><td>${i + 1}</td><td>${day.date.readable}</td><td>${day.timings.Fajr.split(' ')[0]}</td><td>${day.timings.Maghrib.split(' ')[0]}</td></tr>`;
    }).join('');
    document.getElementById('calendarBody').innerHTML = html;
  } catch (e) { document.getElementById('calendarBody').innerHTML = '<tr><td colspan="4" style="text-align:center">Calendar could not load</td></tr>'; }
}
function tick() {
  if (!sehriDate || !iftarDate) return;
  let now = new Date();
  let target, label;
  if (now < sehriDate) { target = sehriDate; label = 'Sehri in'; }
  else if (now < iftarDate) { target = iftarDate; label = 'Iftar in'; }
  else { let t = new Date(sehriDate); t.setDate(t.getDate() + 1); target = t; label = 'Sehri in (Tomorrow)'; }
  let diff = Math.max(0, target - now);
  let h = Math.floor(diff / 3600000), m = Math.floor(diff % 3600000 / 60000), s = Math.floor(diff % 60000 / 1000);
  document.getElementById('countLabel').innerText = label;
  document.getElementById('countdown').innerText = String(h).padStart(2, '0') + ' : ' + String(m).padStart(2, '0') + ' : ' + String(s).padStart(2, '0');
  document.getElementById('countSub').innerText = current.name + ' - ' + label + ' at ' + (label.includes('Sehri') ? document.getElementById('sehriTime').innerText : document.getElementById('iftarTime').innerText);
}
function useMyLocation() {
  if (!navigator.geolocation) { alert('Location not supported'); return; }
  navigator.geolocation.getCurrentPosition(async pos => {
    try {
      let r = await fetch(`https://api.aladhan.com/v1/timings/${Math.floor(Date.now() / 1000)}?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&method=${current.method}`);
      let d = await r.json();
      let city = d.data.meta.timezone.split('/').pop().replace('_', ' ');
      current = { name: city, country: 'World', method: current.method };
      localStorage.setItem('ramadan_city', JSON.stringify(current));
      buildUI(); loadToday(); loadCalendar();
      alert('Location set: ' + city);
    } catch (e) { alert('Could not get location timings'); }
  });
}
function copyDua(text) { navigator.clipboard.writeText(text); alert('Dua Copied!'); }
document.getElementById('todayDate').innerText = new Date().toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
document.getElementById('disclaimerDate').innerText = new Date().toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' });
buildUI(); loadToday(); loadCalendar();
setInterval(tick, 1000);
setInterval(loadToday, 600000);