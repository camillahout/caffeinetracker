(function(){
  // Drink definitions
  const DRINKS = {
    espresso: {name: 'Espresso', mg: 60},
    americano: {name: 'Americano', mg: 150},
    cappuccino: {name: 'Cappuccino', mg: 80}
  };
  const LIMIT = 400;

  // State
  let total = 0;
  let log = [];
  let daily = {}; // map date (YYYY-MM-DD) -> total mg
  let selectedDate = null; // YYYY-MM-DD or null for today

  // Elements
  const totalEl = document.getElementById('total-mg');
  const progressEl = document.getElementById('progress');
  const statusEl = document.getElementById('status');
  const logList = document.getElementById('log-list');
  const buttons = document.querySelectorAll('.drink-btn');
  const resetBtn = document.getElementById('reset');
  const datePicker = document.getElementById('date-picker');

  function dateKey(d = new Date()){
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2,'0');
    const day = String(d.getDate()).padStart(2,'0');
    return `${y}-${m}-${day}`;
  }

  function save() {
    try {
      localStorage.setItem('caffeine_total', String(total));
      localStorage.setItem('caffeine_log', JSON.stringify(log));
      localStorage.setItem('caffeine_daily', JSON.stringify(daily));
    } catch(e) { /* ignore */ }
  }

  function load() {
    try {
      const l = localStorage.getItem('caffeine_log');
      const d = localStorage.getItem('caffeine_daily');
      log = l ? JSON.parse(l) : [];
      daily = d ? JSON.parse(d) : {};
      // initialize today's total from daily records (local date key)
      const todayKey = dateKey();
      total = daily[todayKey] || 0;
    } catch(e) { total = 0; log = []; daily = {}; }
  }

  function fmtTime(ts){
    const d = new Date(ts);
    return d.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  }

  function updateUI(){
  totalEl.textContent = `${total} mg`;
    const pct = Math.min(100, Math.round((total / LIMIT) * 100));
    progressEl.style.width = pct + '%';
    progressEl.setAttribute('aria-valuenow', String(total));
    statusEl.textContent = `${total} / ${LIMIT} mg` + (total > LIMIT ? ' — limit exceeded' : '');

    // color stages
    if (total >= LIMIT) {
      progressEl.style.background = getComputedStyle(document.documentElement).getPropertyValue('--danger') || '#ef4444';
    } else if (total >= 0.75 * LIMIT) {
      progressEl.style.background = getComputedStyle(document.documentElement).getPropertyValue('--warn') || '#f59e0b';
    } else {
      progressEl.style.background = getComputedStyle(document.documentElement).getPropertyValue('--accent') || '#16a34a';
    }

    // build log (filter by selected date)
    const showKey = selectedDate || dateKey();
    const filtered = log.filter(e => (e.dateKey === showKey));
    logList.innerHTML = '';
    if (filtered.length === 0) {
      const li = document.createElement('li'); li.textContent = 'No entries for selected date.'; logList.appendChild(li);
    } else {
      for (let i = filtered.length - 1; i >= 0; i--) {
        const entry = filtered[i];
        const li = document.createElement('li');
        li.textContent = `${fmtTime(entry.ts)} — ${entry.name} (${entry.mg} mg)`;
        logList.appendChild(li);
      }
    }
  // refresh calendar after UI changes
  renderCalendar(14);
  }

  function addDrink(key){
    const d = DRINKS[key];
    if (!d) return;
    // use selected date (or today) for daily totals
    const useKey = selectedDate || dateKey();
    total += d.mg;
    // store real timestamp but also the dateKey the entry belongs to
    log.push({ts: Date.now(), name: d.name, mg: d.mg, dateKey: useKey});
    // update daily total for the chosen date
    daily[useKey] = (daily[useKey] || 0) + d.mg;
    save();
    updateUI();
  }

  function resetAll(){
  total = 0; log = [];
  // clear today's entry but keep history
  const today = dateKey();
  daily[today] = 0;
  save(); updateUI();
  }

  function renderCalendar(daysBack = 14){
    const grid = document.getElementById('calendar');
    grid.innerHTML = '';
    const today = new Date();
    for (let i = daysBack - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
  const key = dateKey(d);
      const amt = daily[key] || 0;
      const cell = document.createElement('div');
      cell.className = 'cal-cell';
      cell.dataset.date = key;
      if (amt >= LIMIT) cell.classList.add('cal-high');
      else if (amt >= 0.75 * LIMIT) cell.classList.add('cal-warn');
      else if (amt > 0) cell.classList.add('cal-low');
  const dayLabel = d.toLocaleDateString([], {weekday:'short', month:'short', day:'numeric'});
      cell.innerHTML = `<div class="day">${dayLabel}</div><div class="amt">${amt} mg</div>`;
      // highlight selected date
      const selKey = selectedDate || dateKey();
      if (key === selKey) cell.classList.add('cal-selected');
      // clicking a cell selects that date
      cell.addEventListener('click', () => {
        selectDate(key);
      });
      grid.appendChild(cell);
    }
  }

  function selectDate(key){
    if (!key) { selectedDate = null; datePicker.value = ''; }
    else { selectedDate = key; datePicker.value = key; }
    // update total to reflect selected day's total
    total = daily[selectedDate || dateKey()] || 0;
    updateUI();
  }

  // attach handlers
  buttons.forEach(btn => {
    btn.addEventListener('click', () => addDrink(btn.dataset.drink));
  });
  resetBtn.addEventListener('click', resetAll);
  if (datePicker) {
    // initialize date picker to today (empty means today)
    datePicker.value = '';
    datePicker.addEventListener('change', (e) => {
      const v = e.target.value; // '' or YYYY-MM-DD
      if (!v) selectDate(null);
      else selectDate(v);
    });
  }

  // init
  load();
  // default selectedDate is null (today)
  selectedDate = null;
  updateUI();
  renderCalendar(14);

  // expose for debugging
  window.caffeineTracker = {addDrink, resetAll};
})();
