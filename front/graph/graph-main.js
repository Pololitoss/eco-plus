// Version avec API - Nouveaux graphiques pour problématique Shifters
// Ce fichier charge les données depuis l'API et génère les graphiques adaptés

// === Configuration Chart.js ===
Chart.defaults.color = '#1a1a1a';
Chart.defaults.font.family = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
Chart.defaults.font.size = 13;

// === Variables globales ===
let reforms = [];
let filteredReforms = [];
let charts = {
    cityComparison: null,
    thematicRadar: null,
    timeline: null,
    scoreDistribution: null
};

// === INITIALISATION ===
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Initialisation des graphiques...');
    await loadData();
    setupFilters();
});

// === CHARGEMENT DES DONNÉES ===
async function loadData() {
    try {
        console.log('Chargement depuis l API...');
        reforms = await fetchReformsFromAPI();
        filteredReforms = [...reforms];
        console.log(`${reforms.length} réformes chargées`);
        
        if (reforms.length === 0) {
            document.getElementById('no-data-message').style.display = 'block';
            return;
        }
        
        updateStatistics();
        updateFilters();
        renderAllCharts();
        renderCityRanking();
        renderTopReforms();
    } catch (error) {
        console.error('Erreur:', error);
        document.getElementById('no-data-message').style.display = 'block';
    }
}

// === STATISTIQUES ===
function updateStatistics() {
    const stats = {
        total: reforms.length,
        cities: [...new Set(reforms.map(r => r.city))].length,
        positive: reforms.filter(r => r.eco_score >= 50).length,
        negative: reforms.filter(r => r.eco_score < 50).length
    };
    
    document.getElementById('total-reforms').textContent = stats.total;
    document.getElementById('total-cities').textContent = stats.cities;
    document.getElementById('positive-reforms').textContent = stats.positive;
    document.getElementById('negative-reforms').textContent = stats.negative;
}

// === FILTRES ===
function updateFilters() {
    const citySelect = document.getElementById('filter-city');
    const yearSelect = document.getElementById('filter-year');
    
    const cities = [...new Set(reforms.map(r => r.city))].sort();
    cities.forEach(city => {
        const option = document.createElement('option');
        option.value = city;
        option.textContent = city;
        citySelect.appendChild(option);
    });
    
    const years = [...new Set(reforms.map(r => new Date(r.date).getFullYear()))].sort((a, b) => b - a);
    years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
    });
}

function setupFilters() {
    document.querySelectorAll('.filter-select').forEach(select => {
        select.addEventListener('change', applyFilters);
    });
}

function applyFilters() {
    const cityFilter = document.getElementById('filter-city').value;
    const categoryFilter = document.getElementById('filter-category').value;
    const yearFilter = document.getElementById('filter-year').value;
    
    filteredReforms = reforms.filter(reform => {
        const matchCity = !cityFilter || reform.city === cityFilter;
        const matchCategory = !categoryFilter || reform.tags?.some(t => t.includes(categoryFilter));
        const matchYear = !yearFilter || new Date(reform.date).getFullYear().toString() === yearFilter;
        return matchCity && matchCategory && matchYear;
    });
    
    renderAllCharts();
    renderCityRanking();
    renderTopReforms();
}

// === RENDU DE TOUS LES GRAPHIQUES ===
function renderAllCharts() {
    renderCityComparisonChart();
    renderThematicRadarChart();
    renderTimelineChart();
    renderScoreDistributionChart();
}

// === 1. COMPARATEUR DE VILLES (Barres horizontales) ===
function renderCityComparisonChart() {
    const cityScores = {};
    const cityReformCount = {};
    
    filteredReforms.forEach(reform => {
        if (!cityScores[reform.city]) {
            cityScores[reform.city] = 0;
            cityReformCount[reform.city] = 0;
        }
        cityScores[reform.city] += reform.eco_score;
        cityReformCount[reform.city]++;
    });
    
    const cityData = Object.keys(cityScores).map(city => ({
        city,
        avgScore: Math.round(cityScores[city] / cityReformCount[city]),
        count: cityReformCount[city]
    })).sort((a, b) => b.avgScore - a.avgScore);
    
    const labels = cityData.map(d => d.city);
    const scores = cityData.map(d => d.avgScore);
    const colors = scores.map(score => {
        if (score >= 70) return '#2d6a4f';
        if (score >= 50) return '#52b788';
        return '#e76f51';
    });
    
    if (charts.cityComparison) charts.cityComparison.destroy();
    
    const ctx = document.getElementById('cityComparisonChart');
    if (!ctx) return;
    
    charts.cityComparison = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Score écologique moyen',
                data: scores,
                backgroundColor: colors,
                borderRadius: 6
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            const city = cityData[context.dataIndex];
                            return [
                                `Score moyen: \${city.avgScore}/100`,
                                `Nombre de réformes: \${city.count}`
                            ];
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    max: 100,
                    title: { display: true, text: 'Score écologique (/100)' }
                }
            }
        }
    });
}

// === 2. RADAR THÉMATIQUE ===
function renderThematicRadarChart() {
    const thematicCount = {};
    const thematicScores = {};
    
    filteredReforms.forEach(reform => {
        reform.tags?.forEach(tag => {
            if (!thematicCount[tag]) {
                thematicCount[tag] = 0;
                thematicScores[tag] = [];
            }
            thematicCount[tag]++;
            thematicScores[tag].push(reform.eco_score);
        });
    });
    
    const topThematics = Object.entries(thematicCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);
    
    const labels = topThematics.map(([tag]) => tag.charAt(0).toUpperCase() + tag.slice(1));
    const counts = topThematics.map(([tag]) => thematicCount[tag]);
    const avgScores = topThematics.map(([tag]) => {
        const scores = thematicScores[tag];
        return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    });
    
    if (charts.thematicRadar) charts.thematicRadar.destroy();
    
    const ctx = document.getElementById('thematicRadarChart');
    if (!ctx) return;
    
    charts.thematicRadar = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Nombre de réformes',
                data: counts,
                backgroundColor: 'rgba(45, 106, 79, 0.2)',
                borderColor: '#2d6a4f',
                borderWidth: 2,
                pointBackgroundColor: '#2d6a4f',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#2d6a4f'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                r: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            return [
                                `Réformes: \${context.parsed.r}`,
                                `Score moyen: \${avgScores[context.dataIndex]}/100`
                            ];
                        }
                    }
                }
            }
        }
    });
}

// === 3. TIMELINE TEMPORELLE ===
function renderTimelineChart() {
    const yearData = {};
    const yearScores = {};
    
    filteredReforms.forEach(reform => {
        const year = new Date(reform.date).getFullYear();
        if (!yearData[year]) {
            yearData[year] = 0;
            yearScores[year] = [];
        }
        yearData[year]++;
        yearScores[year].push(reform.eco_score);
    });
    
    const years = Object.keys(yearData).sort();
    const counts = years.map(year => yearData[year]);
    const avgScores = years.map(year => {
        const scores = yearScores[year];
        return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    });
    
    if (charts.timeline) charts.timeline.destroy();
    
    const ctx = document.getElementById('timelineChart');
    if (!ctx) return;
    
    charts.timeline = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [
                {
                    label: 'Nombre de réformes',
                    data: counts,
                    borderColor: '#2d6a4f',
                    backgroundColor: 'rgba(45, 106, 79, 0.1)',
                    tension: 0.3,
                    fill: true,
                    yAxisID: 'y'
                },
                {
                    label: 'Score moyen',
                    data: avgScores,
                    borderColor: '#52b788',
                    backgroundColor: 'rgba(82, 183, 136, 0.1)',
                    tension: 0.3,
                    fill: true,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: { display: true, text: 'Nombre de réformes' }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: { display: true, text: 'Score moyen (/100)' },
                    grid: { drawOnChartArea: false }
                }
            }
        }
    });
}

// === 4. DISTRIBUTION DES SCORES ===
function renderScoreDistributionChart() {
    const buckets = {
        '0-20': 0,
        '21-40': 0,
        '41-60': 0,
        '61-80': 0,
        '81-100': 0
    };
    
    filteredReforms.forEach(reform => {
        const score = reform.eco_score;
        if (score <= 20) buckets['0-20']++;
        else if (score <= 40) buckets['21-40']++;
        else if (score <= 60) buckets['41-60']++;
        else if (score <= 80) buckets['61-80']++;
        else buckets['81-100']++;
    });
    
    if (charts.scoreDistribution) charts.scoreDistribution.destroy();
    
    const ctx = document.getElementById('scoreDistributionChart');
    if (!ctx) return;
    
    charts.scoreDistribution = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(buckets),
            datasets: [{
                label: 'Nombre de réformes',
                data: Object.values(buckets),
                backgroundColor: [
                    '#e76f51',
                    '#f4a261',
                    '#e9c46a',
                    '#52b788',
                    '#2d6a4f'
                ],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (context) => `\${context.parsed.y} réformes`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 }
                }
            }
        }
    });
}

// === CLASSEMENT DES VILLES ===
function renderCityRanking() {
    const cityScores = {};
    const cityReformCount = {};
    
    filteredReforms.forEach(reform => {
        if (!cityScores[reform.city]) {
            cityScores[reform.city] = 0;
            cityReformCount[reform.city] = 0;
        }
        cityScores[reform.city] += reform.eco_score;
        cityReformCount[reform.city]++;
    });
    
    const ranking = Object.keys(cityScores)
        .map(city => ({
            city,
            avgScore: Math.round(cityScores[city] / cityReformCount[city]),
            count: cityReformCount[city]
        }))
        .sort((a, b) => b.avgScore - a.avgScore);
    
    const container = document.getElementById('city-ranking');
    if (!container) return;
    
    container.innerHTML = ranking.map((item, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '';
        const badgeClass = item.avgScore >= 70 ? 'badge-high' : item.avgScore >= 50 ? 'badge-medium' : 'badge-low';
        
        return `
            <div class="ranking-item">
                <div class="ranking-position">${medal || (index + 1)}</div>
                <div class="ranking-info">
                    <div class="ranking-city">${item.city}</div>
                    <div class="ranking-details">${item.count} réforme${item.count > 1 ? 's' : ''}</div>
                </div>
                <div class="ranking-score">
                    <span class="badge ${badgeClass}">${item.avgScore}/100</span>
                </div>
            </div>
        `;
    }).join('');
}

// === TOP 10 RÉFORMES RÉPLICABLES ===
function renderTopReforms() {
    const topReforms = [...filteredReforms]
        .sort((a, b) => b.eco_score - a.eco_score)
        .slice(0, 10);
    
    const container = document.getElementById('top-reforms-list');
    if (!container) return;
    
    container.innerHTML = topReforms.map((reform, index) => {
        const badgeClass = reform.eco_score >= 70 ? 'badge-high' : reform.eco_score >= 50 ? 'badge-medium' : 'badge-low';
        const mainTag = reform.tags?.[0] || 'autre';
        
        return `
            <div class="reform-item">
                <div class="reform-rank">${index + 1}</div>
                <div class="reform-content">
                    <div class="reform-title">${reform.title}</div>
                    <div class="reform-meta">
                        <span class="reform-city"><img src="../icones/epingle.png" alt="" class="meta-icon-sm"> ${reform.city}</span>
                        <span class="reform-tag"><img src="../icones/tag-forme-noire.png" alt="" class="meta-icon-sm"> ${mainTag}</span>
                        <span class="reform-year"><img src="../icones/calendrier.png" alt="" class="meta-icon-sm"> ${new Date(reform.date).getFullYear()}</span>
                    </div>
                    <div class="reform-description">${reform.description.substring(0, 150)}...</div>
                </div>
                <div class="reform-score">
                    <span class="badge ${badgeClass}">${reform.eco_score}/100</span>
                </div>
            </div>
        `;
    }).join('');
}
