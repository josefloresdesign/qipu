import { siteData } from "./data.js";

export const currencyFormatter = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function initializeSavingsCalculator() {
  const amountEl = document.querySelector("#savingsAmount");
  const treaEl = document.querySelector("#savingsTrea");
  const monthsEl = document.querySelector("#savingsMonths");
  const gainEl = document.querySelector("#savingsGain");
  const totalEl = document.querySelector("#savingsTotal");
  const zeroEl = document.querySelector("#savingsZero");
  const monthsValueEl = document.querySelector("#savingsMonthsValue");

  if (!amountEl || !treaEl || !monthsEl || !gainEl || !totalEl || !zeroEl || !monthsValueEl) {
    return;
  }

  const update = () => {
    const monto = Number.parseFloat(amountEl.value) || 0;
    const trea = Number.parseFloat(treaEl.value) || 0;
    const meses = Number.parseInt(monthsEl.value, 10) || 1;
    const ganancia = monto * (((1 + trea / 100) ** (meses / 12)) - 1);
    const total = monto + ganancia;

    monthsValueEl.textContent = `${meses} meses`;
    gainEl.textContent = currencyFormatter.format(ganancia);
    totalEl.textContent = currencyFormatter.format(total);
    zeroEl.textContent = currencyFormatter.format(0);
  };

  amountEl.value = String(siteData.savingsDefaults.amount);
  treaEl.value = String(siteData.savingsDefaults.trea);
  monthsEl.value = String(siteData.savingsDefaults.months);

  [amountEl, treaEl, monthsEl].forEach((input) => input.addEventListener("input", update));
  update();
}

export function initializeDividendSimulator() {
  const initialEl = document.querySelector("#dividendInitial");
  const monthlyEl = document.querySelector("#dividendMonthly");
  const yieldEl = document.querySelector("#dividendYield");
  const growthEl = document.querySelector("#growthRate");
  const yearsEl = document.querySelector("#yearsRange");
  const reinvestEl = document.querySelector("#reinvestDividends");
  const growthValueEl = document.querySelector("#growthRateValue");
  const yearsValueEl = document.querySelector("#yearsRangeValue");
  const totalContributedEl = document.querySelector("#totalContributed");
  const finalValueEl = document.querySelector("#finalValue");
  const dividendsGeneratedEl = document.querySelector("#dividendGenerated");
  const canvasEl = document.querySelector("#dividendChart");

  if (!initialEl || !monthlyEl || !yieldEl || !growthEl || !yearsEl || !reinvestEl || !growthValueEl || !yearsValueEl || !totalContributedEl || !finalValueEl || !dividendsGeneratedEl || !canvasEl) {
    return;
  }

  initialEl.value = String(siteData.dividendDefaults.initial);
  monthlyEl.value = String(siteData.dividendDefaults.monthly);
  yieldEl.value = String(siteData.dividendDefaults.yield);
  growthEl.value = String(siteData.dividendDefaults.growth);
  yearsEl.value = String(siteData.dividendDefaults.years);
  reinvestEl.checked = siteData.dividendDefaults.reinvest;

  let chartInstance = null;

  const renderChart = (labels, investedValues, finalValues) => {
    const config = {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Dinero que aportaste",
            data: investedValues,
            borderColor: "#0F3D3E",
            backgroundColor: "rgba(15, 61, 62, 0.15)",
            fill: false,
            tension: 0.35,
          },
          {
            label: "Valor estimado de tu inversión",
            data: finalValues,
            borderColor: "#E8A33D",
            backgroundColor: "rgba(232, 163, 61, 0.15)",
            fill: false,
            tension: 0.35,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "bottom" },
          tooltip: {
            callbacks: {
              label: (context) => `${context.dataset.label}: ${currencyFormatter.format(context.parsed.y)}`,
            },
          },
        },
        scales: {
          y: {
            ticks: {
              callback: (value) => currencyFormatter.format(value),
            },
          },
        },
      },
    };

    if (chartInstance) {
      chartInstance.data = config.data;
      chartInstance.options = config.options;
      chartInstance.update();
    } else {
      chartInstance = new Chart(canvasEl, config);
    }
  };

  const update = () => {
    const initial = Number.parseFloat(initialEl.value) || 0;
    const monthlyAporte = Number.parseFloat(monthlyEl.value) || 0;
    const yieldRate = Number.parseFloat(yieldEl.value) || 0;
    const growthAnnual = Number.parseFloat(growthEl.value) || 0;
    const years = Number.parseInt(yearsEl.value, 10) || 1;
    const reinvest = reinvestEl.checked;

    growthValueEl.textContent = `${growthAnnual}%`;
    yearsValueEl.textContent = `${years} años`;

    const labels = [];
    const investedValues = [];
    const finalValues = [];
    let currentValue = initial;
    let dividendsGenerated = 0;
    let totalAportado = initial;

    for (let year = 1; year <= years; year += 1) {
      labels.push(`Año ${year}`);
      const dividendAmount = currentValue * (yieldRate / 100);
      dividendsGenerated += dividendAmount;

      if (reinvest) {
        currentValue = currentValue * (1 + growthAnnual / 100) + dividendAmount + monthlyAporte * 12;
      } else {
        currentValue = currentValue * (1 + growthAnnual / 100) + monthlyAporte * 12;
      }

      totalAportado += monthlyAporte * 12;
      investedValues.push(totalAportado);
      finalValues.push(currentValue + (reinvest ? 0 : dividendsGenerated));
    }

    totalContributedEl.textContent = currencyFormatter.format(totalAportado);
    finalValueEl.textContent = currencyFormatter.format(currentValue + (reinvest ? 0 : dividendsGenerated));
    dividendsGeneratedEl.textContent = currencyFormatter.format(dividendsGenerated);
    renderChart(labels, investedValues, finalValues);
  };

  [initialEl, monthlyEl, yieldEl, growthEl, yearsEl, reinvestEl].forEach((input) => {
    input.addEventListener("input", update);
    input.addEventListener("change", update);
  });

  update();
}
