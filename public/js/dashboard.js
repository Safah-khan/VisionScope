document.addEventListener('DOMContentLoaded', () => {
  const dataEl = document.getElementById('dashboard-data');
  if (!dataEl || typeof Chart === 'undefined') return;

  const dist = JSON.parse(dataEl.textContent);

  const navy = '#1E3A5F';
  const blue = '#2563EB';
  const slate = '#94A3B8';
  const amber = '#A16207';

  // 1. Age-band distribution
  const ageCtx = document.getElementById('chart-age-dist');
  if (ageCtx && dist.age_band_distribution) {
    new Chart(ageCtx, {
      type: 'bar',
      data: {
        labels: Object.keys(dist.age_band_distribution),
        datasets: [
          {
            label: 'Students',
            data: Object.values(dist.age_band_distribution),
            backgroundColor: navy,
          },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } },
    });
  }

  // 2. RUVA+SE distribution
  const ruvaCtx = document.getElementById('chart-ruva-dist');
  if (ruvaCtx && dist.ruva_se_distribution) {
    new Chart(ruvaCtx, {
      type: 'doughnut',
      data: {
        labels: Object.keys(dist.ruva_se_distribution),
        datasets: [
          {
            data: Object.values(dist.ruva_se_distribution),
            backgroundColor: [slate, blue],
          },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });
  }

  // 3. RUVA+SE rate by outdoor activity
  const outCtx = document.getElementById('chart-outdoor-rate');
  if (outCtx && dist.ruva_se_rate_by_outdoor_pct) {
    new Chart(outCtx, {
      type: 'bar',
      data: {
        labels: Object.keys(dist.ruva_se_rate_by_outdoor_pct),
        datasets: [
          {
            label: 'RUVA+SE Rate (%)',
            data: Object.values(dist.ruva_se_rate_by_outdoor_pct),
            backgroundColor: blue,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true, title: { display: true, text: 'Prevalence (%)' } } },
        plugins: { legend: { display: false } },
      },
    });
  }

  // 4. Missingness overview
  const missCtx = document.getElementById('chart-missingness');
  if (missCtx && dist.missingness_pct_by_column) {
    new Chart(missCtx, {
      type: 'bar',
      data: {
        labels: Object.keys(dist.missingness_pct_by_column),
        datasets: [
          {
            label: 'Missing (%)',
            data: Object.values(dist.missingness_pct_by_column),
            backgroundColor: amber,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        scales: { x: { beginAtZero: true, max: 100 } },
        plugins: { legend: { display: false } },
      },
    });
  }
});
