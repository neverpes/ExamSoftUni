const translations = {
  en: {
    brandFirst: "Lead", brandLast: "Predictor",
    language: "Language", currency: "Currency", start: "Campaign Start", end: "Campaign End",
    revenue: "Total Revenue", order: "Avg. Order Value", leadRate: "Lead Response Rate",
    prospectRate: "Prospect Response Rate", prospects: "Prospects", leads: "Leads", customers: "Customers",
    months: "Months", month: "Month #", person: "person", people: "people", forecast: "Campaign forecast",
    chart: "Monthly campaign targets", rates: "Response rates",
    amounts: "Enter a revenue of zero or more and an order value above zero.",
    zeroRate: "Enter a response rate above 0% to calculate its target.",
    dates: "Enter a valid date range to see the monthly targets.",
    missing: "The chart will update when the required targets can be calculated.",
    currencies: { USD: "US Dollar", EUR: "Euro", GBP: "British Pound" },
  },
  de: {
    brandFirst: "Lead", brandLast: "Predictor",
    language: "Sprache", currency: "Währung", start: "Kampagnenstart", end: "Kampagnenende",
    revenue: "Gesamtumsatz", order: "Ø Bestellwert", leadRate: "Lead-Antwortrate",
    prospectRate: "Interessenten-Antwortrate", prospects: "Interessenten", leads: "Leads", customers: "Kunden",
    months: "Monate", month: "Monat ", person: "Person", people: "Personen", forecast: "Kampagnenprognose",
    chart: "Monatliche Kampagnenziele", rates: "Antwortraten",
    amounts: "Gib einen Umsatz ab null und einen Bestellwert über null ein.",
    zeroRate: "Gib eine Antwortrate über 0 % ein, um das Ziel zu berechnen.",
    dates: "Gib einen gültigen Zeitraum ein, um die monatlichen Ziele zu sehen.",
    missing: "Das Diagramm erscheint, sobald sich die Ziele berechnen lassen.",
    currencies: { USD: "US-Dollar", EUR: "Euro", GBP: "Britisches Pfund" },
  },
  bg: {
    brandFirst: "Клиентски", brandLast: " прогнозатор",
    language: "Език", currency: "Валута", start: "Начало на кампанията", end: "Край на кампанията",
    revenue: "Общ приход", order: "Средна стойност на поръчка", leadRate: "Процент отговори от лийдове",
    prospectRate: "Процент отговори от контакти", prospects: "Контакти", leads: "Лийдове", customers: "Клиенти",
    months: "Месеци", month: "Месец ", person: "човек", people: "души", forecast: "Прогноза за кампанията",
    chart: "Месечни цели на кампанията", rates: "Проценти на отговор",
    amounts: "Въведете неотрицателен приход и стойност на поръчка над нула.",
    zeroRate: "Въведете процент на отговор над 0%, за да изчислите целта.",
    dates: "Въведете валиден период, за да видите месечните цели.",
    missing: "Диаграмата ще се обнови, когато целите могат да бъдат изчислени.",
    currencies: { USD: "Щатски долар", EUR: "Евро", GBP: "Британска лира" },
  },
  tr: {
    brandFirst: "Lead", brandLast: "Predictor",
    language: "Dil", currency: "Para Birimi", start: "Kampanya Başlangıcı", end: "Kampanya Bitişi",
    revenue: "Toplam Gelir", order: "Ort. Sipariş Değeri", leadRate: "Müşteri Adayı Yanıt Oranı",
    prospectRate: "Potansiyel Müşteri Yanıt Oranı", prospects: "Potansiyel Müşteriler", leads: "Müşteri Adayları", customers: "Müşteriler",
    months: "Aylar", month: "Ay ", person: "kişi", people: "kişi", forecast: "Kampanya tahmini",
    chart: "Aylık kampanya hedefleri", rates: "Yanıt oranları",
    amounts: "Sıfır veya daha yüksek bir gelir ve sıfırdan büyük bir sipariş değeri girin.",
    zeroRate: "Hedefi hesaplamak için %0'dan büyük bir yanıt oranı girin.",
    dates: "Aylık hedefleri görmek için geçerli bir tarih aralığı girin.",
    missing: "Gerekli hedefler hesaplanabildiğinde grafik güncellenecektir.",
    currencies: { USD: "ABD Doları", EUR: "Avro", GBP: "İngiliz Sterlini" },
  },
};

const currencySymbols = { USD: "$", EUR: "€", GBP: "£" };
const resultNames = ["prospects", "leads", "customers"];
const tooltipAnchor = 0.261;
const get = (id) => document.getElementById(id);
const settings = get("campaign-settings");
const language = get("language");
const currency = get("currency");
const campaignStart = get("campaign-start");
const campaignEnd = get("campaign-end");
const revenue = get("revenue");
const orderValue = get("order-value");
const rates = [get("lead-rate"), get("prospect-rate")];
const plot = get("chart-plot");
const chartRows = get("chart-rows");
const chartTicks = get("chart-ticks");
const tooltip = get("chart-tooltip");
const resultElements = resultNames.map((name) => ({
  total: get(`${name}-total`), percent: get(`${name}-percent`), progress: get(`${name}-progress`),
}));

let labels = translations[language.value];
let numbers;
let compactNumbers;
let scientificNumbers;
let percents;
let precisePercents;
let dates;
let activeMonth = 3;
let tooltipPosition = tooltipAnchor;
let monthCount = 0;
let monthlyResults = new Map();

function updateLanguage() {
  const locale = language.value;
  labels = translations[locale];
  document.documentElement.lang = locale;
  document.title = `${labels.brandFirst}${labels.brandLast}`;
  get("language-flag").dataset.language = locale;
  numbers = new Intl.NumberFormat(locale);
  compactNumbers = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  scientificNumbers = new Intl.NumberFormat(locale, { notation: "scientific", maximumFractionDigits: 1 });
  percents = new Intl.NumberFormat(locale, { style: "percent" });
  precisePercents = new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 2 });
  dates = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
  });

  document.querySelectorAll("[data-label]").forEach((element) => {
    element.textContent = labels[element.dataset.label];
  });
  document.querySelectorAll("[data-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", labels[element.dataset.ariaLabel]);
  });
  for (const option of currency.options) {
    option.textContent = `${currencySymbols[option.value]} ${labels.currencies[option.value]}`;
  }
  updateCalculator();
}

function updateCurrency() {
  document.querySelectorAll(".currency-symbol").forEach((element) => {
    element.textContent = currencySymbols[currency.value];
  });
}

function readAmount(input) {
  if (!input.validity.valid) return null;

  const [mantissa, exponent = "0"] = input.value.toLowerCase().split("e");
  const [whole, fraction = ""] = mantissa.split(".");
  const digits = BigInt(whole + fraction);
  if (digits === 0n) return { numerator: 0n, denominator: 1n };
  if (input.valueAsNumber === 0) return null;

  const decimalPlaces = fraction.length - Number(exponent);
  if (!Number.isSafeInteger(decimalPlaces)) return null;
  return {
    numerator: digits * 10n ** BigInt(Math.max(-decimalPlaces, 0)),
    denominator: 10n ** BigInt(Math.max(decimalPlaces, 0)),
  };
}

function divideUp(numerator, denominator) {
  return (numerator + denominator - 1n) / denominator;
}

function requiredCount(target, rate) {
  if (target === null || rate === 0n) return null;
  return divideUp(target * 10_000n, rate);
}

function updateCalculator() {
  const target = readAmount(revenue);
  const order = readAmount(orderValue);
  const [leadRate, prospectRate] = rates.map((input) => {
    const value = input.valueAsNumber;
    const output = precisePercents.format(value / 100);
    input.parentElement.style.setProperty("--rate", `${value}%`);
    input.setAttribute("aria-valuetext", output);
    get(`${input.id}-value`).value = output;
    return BigInt(Math.round(value * 100));
  });

  const validAmounts = target !== null && order !== null && order.numerator > 0n;
  const customers = validAmounts
    ? divideUp(target.numerator * order.denominator, target.denominator * order.numerator)
    : null;
  const leads = requiredCount(customers, leadRate);
  const prospects = requiredCount(leads, prospectRate);

  showMessage(get("amount-message"), validAmounts ? "" : labels.amounts);
  showMessage(get("rate-message"), leadRate === 0n || prospectRate === 0n ? labels.zeroRate : "");
  const totals = [prospects, leads, customers];
  updateResults(totals);

  get("start-text").textContent = formatDate(campaignStart.valueAsDate);
  get("end-text").textContent = formatDate(campaignEnd.valueAsDate);
  updateChart(totals);
}

function showMessage(element, message) {
  if (element.textContent !== message) element.textContent = message;
  element.hidden = message === "";
}

function formatDate(date) {
  if (!date) return "—";
  if (language.value !== "en") return dates.format(date);
  return dates.formatToParts(date)
    .filter(({ type }) => type !== "literal")
    .map(({ value }) => value)
    .join("-");
}

function share(value, total) {
  return total > 0n ? Number(value * 1_000_000n / total) / 1_000_000 : 0;
}

function formatTotal(value) {
  const whole = numbers.format(value);
  if (whole.length <= 11) return whole;
  const compact = compactNumbers.format(value);
  return compact.length <= 11 ? compact : scientificNumbers.format(value);
}

function updateResults(totals) {
  const prospects = totals[0];
  totals.forEach((value, index) => {
    const { total, percent, progress } = resultElements[index];
    const available = value !== null && prospects !== null;
    const part = available ? share(value, prospects) : 0;
    const display = value === null ? "—" : formatTotal(value);
    if (total.textContent !== display) total.textContent = display;
    total.style.setProperty("--total-size", display.length > 8 ? "25px" : "34px");
    total.title = value === null ? "" : numbers.format(value);
    const displayPercent = available ? percents.format(part) : "—";
    if (percent.textContent !== displayPercent) percent.textContent = displayPercent;
    progress.style.width = `${part * 100}%`;
  });
}

function getMonthCount(start, end) {
  if (!start || !end || end < start) return 0;
  const elapsed = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth();
  const monthEnd = new Date(end);
  monthEnd.setUTCMonth(end.getUTCMonth() + 1, 0);
  const anniversaryDay = Math.min(start.getUTCDate(), monthEnd.getUTCDate());
  return Math.max(1, elapsed + Number(end.getUTCDate() > anniversaryDay));
}

function tickInterval(maximum) {
  const target = (maximum + 3n) / 6n;
  if (target < 2n) return 1n;
  const unit = 10n ** BigInt(target.toString().length - 1);
  const options = [unit, 2n * unit, 5n * unit / 2n, 5n * unit, 10n * unit];
  return options.reduce((best, step) => {
    const distance = step > target ? step - target : target - step;
    const bestDistance = best > target ? best - target : target - best;
    return distance < bestDistance ? step : best;
  });
}

function updateTicks(maximum) {
  const interval = tickInterval(maximum);
  const ticks = document.createDocumentFragment();
  for (let value = 0n; value <= maximum; value += interval) {
    const tick = document.createElement("div");
    tick.className = "chart-tick";
    tick.style.left = `${100 * share(value, maximum)}%`;
    const label = document.createElement("span");
    label.className = "tick-label";
    const count = value >= 1_000n ? compactNumbers.format(value) : numbers.format(value);
    label.textContent = `${count} ${value === 1n ? labels.person : labels.people}`;
    tick.append(label);
    ticks.append(tick);
  }
  chartTicks.replaceChildren(ticks);
}

function createRows(months) {
  const count = Math.min(months, 12);
  const rows = document.createDocumentFragment();
  for (let index = 1; index <= count; index++) {
    const month = Math.ceil(index * months / count);
    const row = document.createElement("button");
    row.className = "chart-row";
    row.type = "button";
    row.dataset.month = month;
    const tick = document.createElement("span");
    tick.className = "month-tick";
    tick.setAttribute("aria-hidden", "true");
    row.append(tick);

    for (const name of resultNames) {
      const bar = document.createElement("span");
      bar.className = `chart-bar bar-${name}`;
      row.append(bar);
    }
    rows.append(row);
  }
  chartRows.replaceChildren(rows);
}

function updateChart(totals) {
  const months = getMonthCount(campaignStart.valueAsDate, campaignEnd.valueAsDate);
  const [prospects] = totals;
  const message = months === 0 ? labels.dates : prospects === null ? labels.missing : "";
  showMessage(get("chart-message"), message);
  plot.hidden = Boolean(message);
  plot.previousElementSibling.hidden = Boolean(message);
  if (message) return;

  if (monthCount !== months) {
    monthCount = months;
    createRows(months);
  }

  const maximum = prospects || 5n;
  updateTicks(maximum);
  monthlyResults = new Map();
  for (const row of chartRows.children) {
    const month = Number(row.dataset.month);
    const heading = `${labels.month}${numbers.format(month)}`;
    row.firstElementChild.textContent = numbers.format(month);
    const details = totals.map((total, index) => {
      const elapsedTarget = total * BigInt(month);
      const ratio = share(elapsedTarget, maximum * BigInt(months));
      row.children[index + 1].style.width = `${100 * ratio}%`;
      return `${labels[resultNames[index]]}: ${formatTotal(divideUp(elapsedTarget, BigInt(months)))}`;
    });
    row.setAttribute("aria-label", [heading, ...details].join(", "));
    monthlyResults.set(month, { row, lines: [heading, ...details] });
  }
  updateTooltip();
}

function updateTooltip() {
  const details = monthlyResults.get(activeMonth);
  tooltip.hidden = !details || plot.hidden;
  if (tooltip.hidden) return;

  tooltip.replaceChildren(...details.lines.map((line) => {
    const text = document.createElement("div");
    text.textContent = line;
    return text;
  }));
  const { row } = details;
  const left = Math.min(plot.clientWidth * tooltipPosition, plot.clientWidth - tooltip.offsetWidth);
  tooltip.style.left = `${Math.max(7, left)}px`;
  tooltip.style.top = `${chartRows.offsetTop + row.offsetTop + row.offsetHeight / 2}px`;
}

settings.addEventListener("submit", (event) => event.preventDefault());
settings.addEventListener("input", (event) => {
  if (event.target === language) updateLanguage();
  else if (event.target === currency) updateCurrency();
  else updateCalculator();
});
rates.forEach((input) => input.addEventListener("input", updateCalculator));

chartRows.addEventListener("pointermove", (event) => {
  const row = event.target.closest(".chart-row");
  if (!row || event.pointerType === "touch") return;
  const bounds = plot.getBoundingClientRect();
  activeMonth = Number(row.dataset.month);
  tooltipPosition = (event.clientX - bounds.left + 10) / bounds.width;
  updateTooltip();
});
chartRows.addEventListener("pointerleave", () => {
  if (chartRows.contains(document.activeElement)) return;
  activeMonth = null;
  updateTooltip();
});
chartRows.addEventListener("focusin", (event) => {
  activeMonth = Number(event.target.dataset.month);
  tooltipPosition = tooltipAnchor;
  updateTooltip();
});
chartRows.addEventListener("focusout", (event) => {
  if (chartRows.contains(event.relatedTarget)) return;
  activeMonth = null;
  updateTooltip();
});
chartRows.addEventListener("click", (event) => {
  const row = event.target.closest(".chart-row");
  if (!row || event.pointerType !== "touch") return;
  activeMonth = Number(row.dataset.month);
  tooltipPosition = tooltipAnchor;
  updateTooltip();
});
window.addEventListener("resize", updateTooltip);

updateLanguage();
updateCurrency();
