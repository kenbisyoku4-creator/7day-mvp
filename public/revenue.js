
const field = id => document.getElementById(id);
const amount = id => Math.max(0, Number(field(id).value) || 0);
const yen = value => new Intl.NumberFormat('ja-JP',{style:'currency',currency:'JPY'}).format(value);
function render(){
  const workshop = amount('price') * amount('seats') * amount('sessions');
  const net = workshop * (1 - Math.min(100, amount('fee')) / 100) - amount('cost') * amount('sessions');
  const hours = amount('hours') * amount('sessions');
  const existing = amount('commission') * amount('cases');
  const total = workshop + existing;
  const values = {workshop, net, existing, total, gap:Math.max(0,1000000-total)};
  Object.entries(values).forEach(([id,value]) => field(id).textContent = yen(value));
  field('hourly').textContent = hours ? yen(net / hours) : '—';
}
field('scenario').addEventListener('change',event=>{
  const [seats,sessions] = [[4,1],[6,2],[6,4]][event.target.selectedIndex];
  field('seats').value = seats;
  field('sessions').value = sessions;
  render();
});
document.querySelectorAll('input').forEach(input=>input.addEventListener('input',render));
render();

const actuals = field('actuals');
const actualFields = ['applications', 'paid', 'workshop', 'existing'];
const actualStatus = field('actual-status');
const month = actuals.elements.namedItem('month');
const storageKey = () => 'rica.revenue.actuals.' + month.value;
month.value = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit'
}).format(new Date());

function showActuals(record) {
  const total = record.workshop + record.existing;
  actualStatus.textContent = `入金合計 ${yen(total)} ／ 100万円まで ${yen(Math.max(0, 1000000 - total))}`;
}

function loadActuals() {
  try {
    const record = JSON.parse(localStorage.getItem(storageKey()) || 'null');
    for (const name of actualFields) actuals.elements.namedItem(name).value = record?.[name] ?? 0;
    if (record) showActuals(record);
    else actualStatus.textContent = 'この月の実績は未入力です。';
  } catch {
    for (const name of actualFields) actuals.elements.namedItem(name).value = 0;
    actualStatus.textContent = 'この月の保存データを読み込めませんでした。';
  }
}

month.addEventListener('change', loadActuals);
actuals.addEventListener('submit', event => {
  event.preventDefault();
  const record = Object.fromEntries(actualFields.map(name => [name, actuals.elements.namedItem(name).valueAsNumber]));
  try {
    localStorage.setItem(storageKey(), JSON.stringify(record));
    showActuals(record);
  } catch {
    actualStatus.textContent = 'このブラウザでは保存できませんでした。';
  }
});
loadActuals();
