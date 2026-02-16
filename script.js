// ===================================
// Neon Analyz - Free Technical Analysis Platform
// Main JavaScript File - yfinance Version
// ===================================

// DOM Elements
const symbolInput = document.getElementById('symbolInput');
const periodSelect = document.getElementById('periodSelect');
const btnAnalyzeSymbol = document.getElementById('btnAnalyzeSymbol');
const resultsSection = document.getElementById('resultsSection');
const loadingState = document.getElementById('loadingState');
const resultsContent = document.getElementById('resultsContent');
const themeToggle = document.getElementById('themeToggle');

// Theme state
const sunIcon = themeToggle.querySelector('.sun-icon');
const moonIcon = themeToggle.querySelector('.moon-icon');

// Helper to set theme
function setTheme(isDark) {
    if (isDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
        sunIcon.style.display = 'block';
        moonIcon.style.display = 'none';
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
        localStorage.setItem('theme', 'light');
    }
}

// Initialize theme
const savedTheme = localStorage.getItem('theme') || 'dark';
setTheme(savedTheme === 'dark');

// Toggle listener
themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    setTheme(currentTheme !== 'dark');
});

// Popular symbol chips
const symbolChips = document.querySelectorAll('.symbol-chip');

// ===================================
// Symbol Chip Handlers
// ===================================
symbolChips.forEach(chip => {
    chip.addEventListener('click', () => {
        const symbol = chip.dataset.symbol;
        symbolInput.value = symbol;
        analyzeSymbol();
    });
});

// ===================================
// Enter key handler
// ===================================
symbolInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        analyzeSymbol();
    }
});

// ===================================
// Analyze Button Handler
// ===================================
btnAnalyzeSymbol.addEventListener('click', analyzeSymbol);

async function analyzeSymbol() {
    const symbol = symbolInput.value.trim().toUpperCase();
    const period = periodSelect.value;

    if (!symbol) {
        showErrorMessage('Lütfen bir hisse senedi sembolü girin');
        return;
    }

    // Show results section with loading state
    resultsSection.style.display = 'block';
    loadingState.style.display = 'block';
    resultsContent.style.display = 'none';
    const simulationContent = document.getElementById('simulationContent');
    if (simulationContent) simulationContent.style.display = 'none';

    // Update loading text
    document.querySelector('.loading-state h3').textContent = `${symbol} Analiz Ediliyor...`;
    document.querySelector('.loading-state p').textContent = 'Teknik göstergeler hesaplanıyor';

    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
        const analysis = await fetchAnalysis(symbol, period);

        if (analysis) {
            populateAnalysisUI(analysis);
            loadingState.style.display = 'none';
            resultsContent.style.display = 'block';
        }
    } catch (error) {
        console.error('Analysis error:', error);
        showErrorMessage(error.message || 'Analiz sırasında bir hata oluştu');
        resultsSection.style.display = 'none';
    }
}


// ===================================
// Favorites Logic
// ===================================
const btnToggleFavorite = document.getElementById('btnToggleFavorite');
const favoriteSymbolsArea = document.getElementById('favoriteSymbolsArea');
const favoriteChips = document.getElementById('favoriteChips');

// Load favorites from local storage
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

function updateFavoritesUI() {
    favoriteChips.innerHTML = '';

    if (favorites.length === 0) {
        favoriteSymbolsArea.style.display = 'none';
    } else {
        favoriteSymbolsArea.style.display = 'flex';
        favorites.forEach(symbol => {
            const chip = document.createElement('button');
            chip.className = 'symbol-chip favorite';
            chip.textContent = symbol;
            chip.dataset.symbol = symbol;

            // Allow removing logic? For now just click to analyze.
            // Maybe right click to remove? Or small x.
            // Let's keep it simple: Click to analyze.

            chip.addEventListener('click', () => {
                symbolInput.value = symbol;
                analyzeSymbol();
            });

            favoriteChips.appendChild(chip);
        });
    }

    // Update button state based on current input
    updateFavoriteButtonState();
}

function updateFavoriteButtonState() {
    const currentSymbol = symbolInput.value.trim().toUpperCase();
    const isFavorite = favorites.includes(currentSymbol);
    const svg = btnToggleFavorite.querySelector('svg');

    if (isFavorite) {
        btnToggleFavorite.classList.add('active');
        svg.setAttribute('fill', 'currentColor');
    } else {
        btnToggleFavorite.classList.remove('active');
        svg.setAttribute('fill', 'none');
    }
}

// Toggle Favorite Handler
btnToggleFavorite.addEventListener('click', () => {
    const symbol = symbolInput.value.trim().toUpperCase();
    if (!symbol) return;

    if (favorites.includes(symbol)) {
        favorites = favorites.filter(s => s !== symbol);
    } else {
        favorites.push(symbol);
    }

    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesUI();
});

// Update button state when input changes
symbolInput.addEventListener('input', updateFavoriteButtonState);

// Initialize UI
updateFavoritesUI();

// ===================================
// Fetch Analysis from Backend
// ===================================
async function fetchAnalysis(symbol, period) {
    try {
        const API_URL = 'http://localhost:8000/api/analyze-symbol';

        console.log(`Fetching analysis for ${symbol}...`);

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                symbol: symbol,
                period: period
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Sembol bulunamadı: ${symbol}`);
        }

        const data = await response.json();
        console.log('Analysis received');

        return data;

    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ===================================
// Populate Analysis UI
// ===================================
function populateAnalysisUI(analysis) {
    // Update Title
    const resultTitle = document.getElementById('resultTitle');
    if (resultTitle) {
        resultTitle.textContent = `${symbolInput.value.trim().toUpperCase()} - Analiz Sonucu`;
    }

    // Sentiment Badge
    const sentimentBadge = document.getElementById('sentimentBadge');
    const sentimentText = document.getElementById('sentimentText');

    sentimentBadge.className = `sentiment-badge ${analysis.sentiment}`;

    const sentimentLabels = {
        bullish: 'Yükseliş Eğilimi',
        bearish: 'Düşüş Eğilimi',
        neutral: 'Nötr'
    };
    sentimentText.textContent = sentimentLabels[analysis.sentiment];

    // Summary
    document.getElementById('summaryText').textContent = analysis.summary;

    // Detailed Findings
    const analysisSections = document.getElementById('analysisSections');
    analysisSections.innerHTML = '';

    analysis.findings.forEach(finding => {
        const item = document.createElement('div');
        item.className = 'analysis-item';
        // Note: The border color logic is handled in CSS, but we can make it dynamic if we want distinct colors per finding type.
        // For now, consistent blue/accent is better for clean UI.
        item.innerHTML = `
            <h4>${finding.title}</h4>
            <p>${finding.content}</p>
        `;
        analysisSections.appendChild(item);
    });

    // Trade Strategy
    const strategyGrid = document.getElementById('strategyGrid');
    strategyGrid.innerHTML = `
        <div class="strategy-item entry">
            <h4>Giriş Bölgesi (Entry)</h4>
            <p>${analysis.strategy.entry}</p>
        </div>
        <div class="strategy-item sl">
            <h4>Zarar Kes (Stop-Loss)</h4>
            <p>${analysis.strategy.stopLoss}</p>
        </div>
        <div class="strategy-item tp">
            <h4>Kar Al (Take-Profit)</h4>
            <p>${analysis.strategy.takeProfit}</p>
        </div>
        <div class="strategy-item rr">
            <h4>Risk / Getiri</h4>
            <p>${analysis.strategy.riskReward}</p>
        </div>
    `;

    // Smooth scroll to results
    setTimeout(() => {
        resultsContent.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);

    // Render Chart
    if (analysis.chart_data) {
        renderChart(analysis.chart_data, analysis.symbol || 'Unknown');
    }

    // Show Price Badge
    const priceBadge = document.getElementById('priceBadge');
    if (priceBadge && analysis.chart_data && analysis.chart_data.candles.length > 0) {
        const lastCandle = analysis.chart_data.candles[analysis.chart_data.candles.length - 1];
        const sym = symbolInput.value.trim().toUpperCase();
        const currency = sym.endsWith('.IS') ? '₺' : '$';
        priceBadge.textContent = `${currency}${lastCandle.c.toFixed(2)}`;
        priceBadge.style.display = 'block';
        priceBadge.style.color = lastCandle.c >= lastCandle.o ? 'var(--accent-color)' : 'var(--danger-color)';
    }
}

// ===================================
// Render Chart (Chart.js)
// ===================================
let priceChart = null;

function renderChart(chartData, symbol) {
    const ctx = document.getElementById('priceChart').getContext('2d');

    // Destroy existing chart if it exists
    if (priceChart) {
        priceChart.destroy();
    }

    // Parse data
    // For line chart, we just need dates and close prices.
    // But we can also show High/Low if we want, but let's stick to Close for reliability first.
    const dates = chartData.indicators.dates;
    const closePrices = chartData.candles.map(c => ({ x: c.x, y: c.c }));

    // SMA Datasets
    const datasets = [
        {
            label: 'Fiyat',
            data: closePrices,
            type: 'line',
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            borderWidth: 2,
            pointRadius: 0,
            fill: true,
            tension: 0.1
        },
        {
            label: 'SMA 20',
            data: chartData.indicators.sma20.map((val, i) => ({ x: dates[i], y: val })),
            type: 'line',
            borderColor: '#fbbf24', // Amber
            borderWidth: 1,
            pointRadius: 0,
            borderDash: [5, 5],
            tension: 0.1
        },
        {
            label: 'SMA 50',
            data: chartData.indicators.sma50.map((val, i) => ({ x: dates[i], y: val })),
            type: 'line',
            borderColor: '#ef4444', // Red
            borderWidth: 1,
            pointRadius: 0,
            tension: 0.1
        }
    ];

    priceChart = new Chart(ctx, {
        type: 'line',
        data: {
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                title: {
                    display: true,
                    text: `${symbol} - Fiyat ve Hareketli Ortalamalar`,
                    color: '#9ca3af'
                },
                legend: {
                    labels: {
                        color: '#9ca3af'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return `${context.dataset.label}: ${context.raw.y}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    type: 'time',
                    time: {
                        unit: 'day'
                    },
                    ticks: {
                        color: '#6b7280'
                    },
                    grid: {
                        color: 'rgba(107, 114, 128, 0.1)'
                    }
                },
                y: {
                    ticks: {
                        color: '#6b7280'
                    },
                    grid: {
                        color: 'rgba(107, 114, 128, 0.1)'
                    }
                }
            }
        }
    });
}

// ===================================
// Error Handling
// ===================================
function showErrorMessage(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
            <path d="M12 8v4M12 16h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <div>
            <strong>Hata</strong>
            <p>${message}</p>
        </div>
    `;

    // Insert at top of page
    const main = document.querySelector('.main');
    main.insertBefore(errorDiv, main.firstChild);

    // Scroll to error
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Remove after 5 seconds
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

// ===================================
// Comparison Logic
// ===================================
const btnInitCompare = document.getElementById('btnInitCompare');
const compareInputGroup = document.getElementById('compareInputGroup');
const compareSymbolInput = document.getElementById('compareSymbolInput');
const btnApplyCompare = document.getElementById('btnApplyCompare');
const btnCancelCompare = document.getElementById('btnCancelCompare');

btnInitCompare.addEventListener('click', () => {
    btnInitCompare.style.display = 'none';
    compareInputGroup.style.display = 'flex';
    compareSymbolInput.focus();
});

btnCancelCompare.addEventListener('click', () => {
    compareInputGroup.style.display = 'none';
    btnInitCompare.style.display = 'block';
    // If currently comparing, revert to normal analysis of the primary symbol
    if (priceChart && priceChart.options.plugins.title.text.includes('Karşılaştırma')) {
        analyzeSymbol(); // Re-fetch/re-render primary symbol
    }
});

btnApplyCompare.addEventListener('click', compareSymbols);
compareSymbolInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') compareSymbols();
});

async function compareSymbols() {
    const symbol1 = symbolInput.value.trim().toUpperCase();
    const symbol2 = compareSymbolInput.value.trim().toUpperCase();
    const period = periodSelect.value;

    if (!symbol1 || !symbol2) return;

    // UI Loading
    // We could add a specific loading state for chart, but main loader is fine for now
    loadingState.style.display = 'block';
    resultsContent.style.display = 'none'; // Temporarily hide

    try {
        const response = await fetch('http://localhost:8000/api/compare-symbols', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ symbol1, symbol2, period })
        });

        if (!response.ok) throw new Error('Karşılaştırma verisi alınamadı');

        const data = await response.json();

        // Restore UI
        loadingState.style.display = 'none';
        resultsContent.style.display = 'block';

        renderComparisonChart(data);

    } catch (error) {
        console.error(error);
        showErrorMessage(error.message);
        loadingState.style.display = 'none';
        resultsContent.style.display = 'block'; // Restore results even if fail
    }
}

function renderComparisonChart(data) {
    const ctx = document.getElementById('priceChart').getContext('2d');

    if (priceChart) priceChart.destroy();

    // Prepare Data
    // Series 1
    const dataset1 = {
        label: `${data.series1.symbol} (%)`,
        data: data.series1.data.map((val, i) => ({ x: data.dates[i], y: val })),
        borderColor: '#3b82f6', // Primary Blue
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        fill: false,
        pointRadius: 0,
        tension: 0.1
    };

    // Series 2
    const dataset2 = {
        label: `${data.series2.symbol} (%)`,
        data: data.series2.data.map((val, i) => ({ x: data.dates[i], y: val })),
        borderColor: '#ef4444', // Red
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderWidth: 2,
        fill: false,
        pointRadius: 0,
        tension: 0.1
    };

    priceChart = new Chart(ctx, {
        type: 'line',
        data: {
            datasets: [dataset1, dataset2]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                title: {
                    display: true,
                    text: `${data.series1.symbol} vs ${data.series2.symbol} - Getiri Karşılaştırması (%)`,
                    color: '#9ca3af'
                },
                legend: {
                    labels: { color: '#9ca3af' }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return `${context.dataset.label}: %${context.raw.y.toFixed(2)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    type: 'time',
                    time: { unit: 'day' },
                    ticks: { color: '#6b7280' },
                    grid: { color: 'rgba(107, 114, 128, 0.1)' }
                },
                y: {
                    ticks: {
                        color: '#6b7280',
                        callback: function (value) { return '%' + value; }
                    },
                    grid: { color: 'rgba(107, 114, 128, 0.1)' }
                }
            }
        }
    });
}
console.log('%c🚀 Neon Analyz - Free Technical Analysis Platform', 'color: #3b82f6; font-size: 16px; font-weight: bold;');
console.log('%c✅ 100% FREE - No API costs!', 'color: #10b981; font-size: 14px; font-weight: bold;');
console.log('%cPowered by yfinance + pandas_ta', 'color: #f59e0b; font-size: 12px;');

// ===================================
// Social Sharing
// ===================================
function shareAnalysis(platform) {
    const titleElement = document.getElementById('resultTitle');
    const symbol = titleElement ? titleElement.textContent.split(' - ')[0] : "HİSSE";

    // Scrape data from the UI
    const summaryText = document.querySelector('.summary-text') ? document.querySelector('.summary-text').textContent : "";

    // Extract Price
    let price = "N/A";
    const priceMatch = summaryText.match(/fiyat:\s*([₺$]?[\d.,]+)/i);
    if (priceMatch) price = priceMatch[1];

    // Extract Sentiment
    const sentimentElement = document.querySelector('#sentimentText');
    const sentiment = sentimentElement ? sentimentElement.textContent : "N/A";

    // Strategy
    const entry = document.querySelector('.strategy-item.entry p') ? document.querySelector('.strategy-item.entry p').textContent : "";
    const tp = document.querySelector('.strategy-item.tp p') ? document.querySelector('.strategy-item.tp p').textContent : "";

    // Construct Message
    let text = `🚀 *${symbol} Analizi (Neon Analyz)*\n\n`;
    text += `💵 *Fiyat:* ${price}\n`;
    text += `📊 *Sinyal:* ${sentiment}\n\n`;

    if (entry) text += `📥 *Giriş:* ${entry}\n`;
    if (tp) text += `🎯 *Hedef:* ${tp}\n\n`;

    text += `_Yapay zeka destekli ücretsiz teknik analiz_`;

    // Encode and Open
    const encodedText = encodeURIComponent(text);
    let url = "";

    if (platform === 'whatsapp') {
        url = `https://wa.me/?text=${encodedText}`;
    } else if (platform === 'telegram') {
        url = `https://t.me/share/url?url=${encodeURIComponent('http://localhost:8081')}&text=${encodedText}`;
    }

    window.open(url, '_blank');
}


// ===================================
// Interactive Trading Simulation Game
// ===================================
const btnSimulate = document.getElementById('btnSimulate');
const simulationContent = document.getElementById('simulationContent');
let simChart = null;
let simPlayInterval = null;
let simIsPlaying = false;

// Simulation State
let simState = {
    prices: [],
    currentIndex: 0,
    balance: 0,
    initialCapital: 0,
    position: 0,
    buyPrice: 0,
    currency: '$',
    symbol: '',
    trades: [],
    isRunning: false
};

if (btnSimulate) {
    btnSimulate.addEventListener('click', startSimulation);
}

async function startSimulation() {
    const symbol = symbolInput.value.trim().toUpperCase();
    const period = '1y';

    if (!symbol) {
        showErrorMessage('Lütfen bir hisse senedi sembolü girin');
        return;
    }

    // Stop any existing playback
    simPause();

    // UI: Show loading
    resultsSection.style.display = 'block';
    loadingState.style.display = 'block';
    resultsContent.style.display = 'none';
    simulationContent.style.display = 'none';

    document.querySelector('.loading-state h3').textContent = `${symbol} Simülasyonu Yükleniyor...`;
    document.querySelector('.loading-state p').textContent = 'Geçmiş fiyat verileri hazırlanıyor';

    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
        const response = await fetch('http://localhost:8000/api/simulation-data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ symbol, period })
        });

        if (!response.ok) throw new Error('Simülasyon verisi alınamadı');

        const data = await response.json();

        // Initialize Game State
        simState = {
            prices: data.prices,
            currentIndex: 20,
            balance: data.initial_capital,
            initialCapital: data.initial_capital,
            position: 0,
            buyPrice: 0,
            currency: data.currency,
            symbol: data.symbol,
            trades: [],
            isRunning: true
        };

        // Hide loading, show simulation
        loadingState.style.display = 'none';
        simulationContent.style.display = 'block';

        document.getElementById('simResultTitle').textContent = `🎮 ${symbol} - Trading Simülasyonu`;

        // Reset UI
        document.getElementById('simFinalScore').style.display = 'none';
        document.getElementById('simActions').style.display = 'block';
        document.getElementById('simTradeLog').innerHTML = '<p style="color: var(--text-secondary);">Henüz işlem yok. Oynatın ve istediğiniz anda AL/SAT butonlarına basın.</p>';

        // Setup progress bar
        const progressBar = document.getElementById('simProgress');
        progressBar.min = 20;
        progressBar.max = simState.prices.length - 1;
        progressBar.value = 20;

        // Render initial chart and update UI
        renderSimChart();
        updateSimUI();

    } catch (error) {
        console.error(error);
        showErrorMessage(error.message);
        loadingState.style.display = 'none';
    }
}

// Render the simulation chart up to the current day
function renderSimChart() {
    const ctx = document.getElementById('simChart').getContext('2d');
    if (simChart) simChart.destroy();

    const visiblePrices = simState.prices.slice(0, simState.currentIndex + 1);
    const labels = visiblePrices.map(p => p.date);
    const closeData = visiblePrices.map(p => p.close);

    simChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Fiyat',
                data: closeData,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.08)',
                borderWidth: 2,
                pointRadius: 0,
                fill: true,
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 150 },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (c) => `${simState.currency}${c.raw.toFixed(2)}`
                    }
                }
            },
            scales: {
                x: {
                    type: 'time',
                    time: { unit: 'week' },
                    grid: { color: 'rgba(128, 128, 128, 0.1)' }
                },
                y: {
                    grid: { color: 'rgba(128, 128, 128, 0.1)' }
                }
            }
        }
    });
}

// Efficiently update chart by pushing new data point(s)
function updateSimChart() {
    if (!simChart) {
        renderSimChart();
        return;
    }
    const visiblePrices = simState.prices.slice(0, simState.currentIndex + 1);
    simChart.data.labels = visiblePrices.map(p => p.date);
    simChart.data.datasets[0].data = visiblePrices.map(p => p.close);
    simChart.update('none'); // No animation for speed
}

// Update simulation UI elements
function updateSimUI() {
    const currentPrice = simState.prices[simState.currentIndex].close;
    const equity = simState.balance + (simState.position * currentPrice);
    const pnl = ((equity - simState.initialCapital) / simState.initialCapital) * 100;
    const fmt = (n) => `${simState.currency}${n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    document.getElementById('simBalance').textContent = fmt(simState.balance);
    document.getElementById('simEquity').textContent = fmt(equity);
    document.getElementById('simCurrentPrice').textContent = `${simState.currency}${currentPrice.toFixed(2)}`;
    document.getElementById('simDay').textContent = `${simState.currentIndex + 1} / ${simState.prices.length}`;

    const pnlElem = document.getElementById('simPnl');
    pnlElem.textContent = `%${pnl.toFixed(2)}`;
    pnlElem.style.color = pnl >= 0 ? 'var(--accent-color)' : 'var(--danger-color)';

    if (simState.position > 0) {
        const posReturn = ((currentPrice - simState.buyPrice) / simState.buyPrice * 100).toFixed(2);
        document.getElementById('simPosition').innerHTML = `${simState.position.toFixed(4)} adet<br><small style="color: ${posReturn >= 0 ? 'var(--accent-color)' : 'var(--danger-color)'}">(${posReturn >= 0 ? '+' : ''}${posReturn}%)</small>`;
    } else {
        document.getElementById('simPosition').textContent = 'Yok';
    }

    // Button states
    document.getElementById('simBtnBuy').disabled = simState.position > 0;
    document.getElementById('simBtnSell').disabled = simState.position === 0;

    // Progress bar
    const progressBar = document.getElementById('simProgress');
    if (progressBar) progressBar.value = simState.currentIndex;
}

// Advance one day
function simAdvanceDay() {
    if (simState.currentIndex >= simState.prices.length - 1) {
        simPause();
        endSimulation();
        return false;
    }
    simState.currentIndex++;
    updateSimChart();
    updateSimUI();
    return true;
}

// Jump multiple days
function simJump(days) {
    if (!simState.isRunning) return;
    const target = Math.min(
        Math.max(20, simState.currentIndex + days),
        simState.prices.length - 1
    );
    simState.currentIndex = target;
    updateSimChart();
    updateSimUI();
    if (target >= simState.prices.length - 1) {
        simPause();
        endSimulation();
    }
}

// ---- PLAYBACK CONTROLS ----
function simPlay() {
    if (!simState.isRunning || simIsPlaying) return;
    simIsPlaying = true;
    document.getElementById('simBtnPlayPause').innerHTML = '⏸️ Durdur';
    const speed = parseInt(document.getElementById('simSpeed').value) || 400;
    simPlayInterval = setInterval(() => {
        if (!simAdvanceDay()) {
            simPause();
        }
    }, speed);
}

function simPause() {
    simIsPlaying = false;
    if (simPlayInterval) {
        clearInterval(simPlayInterval);
        simPlayInterval = null;
    }
    const btn = document.getElementById('simBtnPlayPause');
    if (btn) btn.innerHTML = '▶️ Oynat';
}

function simTogglePlayPause() {
    if (simIsPlaying) {
        simPause();
    } else {
        simPlay();
    }
}

// BUY action
function simBuy() {
    if (!simState.isRunning || simState.position > 0) return;
    simPause(); // Pause on trade
    const price = simState.prices[simState.currentIndex].close;
    const date = simState.prices[simState.currentIndex].date;
    const shares = simState.balance / price;
    simState.position = shares;
    simState.buyPrice = price;
    simState.balance = 0;

    simState.trades.push({ type: 'BUY', date, price, shares });
    addTradeLog('BUY', date, price, shares);
    updateSimUI();
}

// SELL action
function simSell() {
    if (!simState.isRunning || simState.position === 0) return;
    simPause(); // Pause on trade
    const price = simState.prices[simState.currentIndex].close;
    const date = simState.prices[simState.currentIndex].date;
    const revenue = simState.position * price;
    const profitPct = ((price - simState.buyPrice) / simState.buyPrice * 100).toFixed(2);

    simState.trades.push({ type: 'SELL', date, price, shares: simState.position, profit: revenue - (simState.position * simState.buyPrice), profitPct });
    addTradeLog('SELL', date, price, simState.position, profitPct);

    simState.balance = revenue;
    simState.position = 0;
    simState.buyPrice = 0;
    updateSimUI();
}

// Add entry to trade log
function addTradeLog(type, date, price, shares, profitPct) {
    const log = document.getElementById('simTradeLog');
    if (simState.trades.length <= 1 && log.querySelector('p')) {
        log.innerHTML = '';
    }

    const entry = document.createElement('div');
    entry.style.cssText = 'display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid var(--card-border);';

    const isBuy = type === 'BUY';
    const emoji = isBuy ? '🟢' : '🔴';
    const label = isBuy ? 'ALIM' : 'SATIŞ';

    let details = `${emoji} <strong>${label}</strong> | ${date} | ${simState.currency}${price.toFixed(2)}`;
    if (!isBuy && profitPct !== undefined) {
        const color = profitPct >= 0 ? 'var(--accent-color)' : 'var(--danger-color)';
        details += ` | <span style="color: ${color}; font-weight: 700;">%${profitPct}</span>`;
    }

    entry.innerHTML = details;
    log.prepend(entry);
}

// End simulation
function endSimulation() {
    simState.isRunning = false;
    simPause();

    // Force sell if still holding
    const lastPrice = simState.prices[simState.prices.length - 1].close;
    if (simState.position > 0) {
        const revenue = simState.position * lastPrice;
        simState.balance += revenue;
        simState.position = 0;
    }

    const totalReturn = ((simState.balance - simState.initialCapital) / simState.initialCapital * 100);
    const fmt = (n) => `${simState.currency}${n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    // Show Final Score
    document.getElementById('simActions').style.display = 'none';
    const scoreCard = document.getElementById('simFinalScore');
    scoreCard.style.display = 'block';

    document.getElementById('finalInitial').textContent = fmt(simState.initialCapital);
    document.getElementById('finalEquity').textContent = fmt(simState.balance);

    const finalReturnElem = document.getElementById('finalReturn');
    finalReturnElem.textContent = `%${totalReturn.toFixed(2)}`;
    finalReturnElem.style.color = totalReturn >= 0 ? 'var(--accent-color)' : 'var(--danger-color)';

    document.getElementById('finalTrades').textContent = simState.trades.filter(t => t.type === 'SELL').length;

    updateSimUI();
    scoreCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ---- EVENT LISTENERS ----
document.getElementById('simBtnBuy')?.addEventListener('click', simBuy);
document.getElementById('simBtnSell')?.addEventListener('click', simSell);
document.getElementById('simBtnPlayPause')?.addEventListener('click', simTogglePlayPause);
document.getElementById('simBtnPrev5')?.addEventListener('click', () => { simPause(); simJump(-5); });
document.getElementById('simBtnNext5')?.addEventListener('click', () => { simPause(); simJump(5); });
document.getElementById('simBtnRestart')?.addEventListener('click', startSimulation);

// Progress bar seek
document.getElementById('simProgress')?.addEventListener('input', function () {
    if (!simState.isRunning) return;
    simPause();
    simState.currentIndex = parseInt(this.value);
    updateSimChart();
    updateSimUI();
});

// Speed change while playing
document.getElementById('simSpeed')?.addEventListener('change', function () {
    if (simIsPlaying) {
        simPause();
        simPlay();
    }
});

// ===================================
// Chart Image Analysis - Tab System
// ===================================
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');

        // Update buttons
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update content
        tabContents.forEach(tc => tc.classList.remove('active'));
        document.getElementById(targetTab).classList.add('active');
    });
});

// ===================================
// Chart Image Upload - Drag & Drop
// ===================================
let uploadedChartFile = null;
let uploadedChartDataURL = null;

const chartDropzone = document.getElementById('chartDropzone');
const chartFileInput = document.getElementById('chartFileInput');
const dropzoneContent = document.getElementById('dropzoneContent');
const dropzonePreview = document.getElementById('dropzonePreview');
const chartPreviewImg = document.getElementById('chartPreviewImg');
const removeChartBtn = document.getElementById('removeChartImg');

// Drag events
if (chartDropzone) {
    ['dragenter', 'dragover'].forEach(evt => {
        chartDropzone.addEventListener(evt, (e) => {
            e.preventDefault();
            e.stopPropagation();
            chartDropzone.classList.add('dragover');
        });
    });

    ['dragleave', 'drop'].forEach(evt => {
        chartDropzone.addEventListener(evt, (e) => {
            e.preventDefault();
            e.stopPropagation();
            chartDropzone.classList.remove('dragover');
        });
    });

    chartDropzone.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        if (files.length > 0) handleChartFile(files[0]);
    });
}

// File input change
if (chartFileInput) {
    chartFileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) handleChartFile(e.target.files[0]);
    });
}

// Remove image
if (removeChartBtn) {
    removeChartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        clearChartUpload();
    });
}

function handleChartFile(file) {
    // Validate
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
        showErrorMessage('Lütfen PNG veya JPG formatında bir görsel yükleyin.');
        return;
    }
    if (file.size > 10 * 1024 * 1024) {
        showErrorMessage('Dosya boyutu 10MB\'dan küçük olmalıdır.');
        return;
    }

    uploadedChartFile = file;

    // Preview with FileReader
    const reader = new FileReader();
    reader.onload = (e) => {
        uploadedChartDataURL = e.target.result;
        chartPreviewImg.src = uploadedChartDataURL;
        dropzoneContent.style.display = 'none';
        dropzonePreview.style.display = 'flex';
    };
    reader.readAsDataURL(file);
}

function clearChartUpload() {
    uploadedChartFile = null;
    uploadedChartDataURL = null;
    chartPreviewImg.src = '';
    dropzoneContent.style.display = 'flex';
    dropzonePreview.style.display = 'none';
    if (chartFileInput) chartFileInput.value = '';
}

// ===================================
// Chart Image Analysis - API Call
// ===================================
const btnAnalyzeChart = document.getElementById('btnAnalyzeChart');
const chartSymbolInput = document.getElementById('chartSymbolInput');
const chartPeriodSelect = document.getElementById('chartPeriodSelect');

if (btnAnalyzeChart) {
    btnAnalyzeChart.addEventListener('click', analyzeChartImage);
}

if (chartSymbolInput) {
    chartSymbolInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') analyzeChartImage();
    });
}

async function analyzeChartImage() {
    const symbol = chartSymbolInput.value.trim().toUpperCase();
    const period = chartPeriodSelect.value;

    if (!symbol) {
        showErrorMessage('Lütfen bir hisse senedi sembolü girin.');
        return;
    }

    // Show loading
    resultsSection.style.display = 'block';
    loadingState.style.display = 'block';
    resultsContent.style.display = 'none';
    simulationContent.style.display = 'none';

    document.querySelector('.loading-state h3').textContent = `${symbol} Sinyal Analizi...`;
    document.querySelector('.loading-state p').textContent = 'Teknik göstergeler hesaplanıyor ve sinyaller üretiliyor';

    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
        const response = await fetch('http://localhost:8000/api/analyze-chart-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ symbol, period })
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.detail || 'Analiz başarısız oldu');
        }

        const data = await response.json();

        // Show results
        loadingState.style.display = 'none';
        resultsContent.style.display = 'block';

        // Populate analysis UI (reuse existing)
        populateAnalysisUI(data);

        // Populate signal cards
        renderSignalCards(data.signal_data);

        // Show uploaded image in results if available
        const signalImageCard = document.getElementById('signalImageCard');
        const signalPreviewImg = document.getElementById('signalPreviewImg');
        if (uploadedChartDataURL && signalImageCard && signalPreviewImg) {
            signalPreviewImg.src = uploadedChartDataURL;
            signalImageCard.style.display = 'block';
        } else if (signalImageCard) {
            signalImageCard.style.display = 'none';
        }

    } catch (error) {
        console.error('Chart analysis error:', error);
        showErrorMessage(error.message || 'Grafik analizi sırasında bir hata oluştu.');
        loadingState.style.display = 'none';
    }
}

// ===================================
// Render Signal Cards
// ===================================
function renderSignalCards(signalData) {
    const signalSection = document.getElementById('signalSection');
    if (!signalSection || !signalData) return;

    signalSection.style.display = 'block';

    // Overall signal badge
    const signalIcon = document.getElementById('signalIcon');
    const signalText = document.getElementById('signalText');
    const overallBadge = document.getElementById('overallSignalBadge');

    const signalConfig = {
        'AL': { icon: '🟢', className: 'signal-buy', label: 'AL' },
        'SAT': { icon: '🔴', className: 'signal-sell', label: 'SAT' },
        'BEKLE': { icon: '🟡', className: 'signal-hold', label: 'BEKLE' }
    };

    const config = signalConfig[signalData.overall_signal] || signalConfig['BEKLE'];
    signalIcon.textContent = config.icon;
    signalText.textContent = config.label;
    overallBadge.className = `signal-badge ${config.className}`;

    // Price and confidence
    document.getElementById('signalPrice').textContent = signalData.current_price;

    const confidenceLabels = {
        'yüksek': '🔒 Yüksek Güven',
        'orta': '🔓 Orta Güven',
        'düşük': '🔑 Düşük Güven'
    };
    document.getElementById('signalConfidence').textContent = confidenceLabels[signalData.overall_confidence] || signalData.overall_confidence;

    // Counts
    document.getElementById('countBuy').textContent = signalData.buy_count;
    document.getElementById('countSell').textContent = signalData.sell_count;
    document.getElementById('countHold').textContent = signalData.hold_count;

    // Individual signal items
    const signalItems = document.getElementById('signalItems');
    signalItems.innerHTML = '';

    signalData.signals.forEach(signal => {
        const itemConfig = signalConfig[signal.type] || signalConfig['BEKLE'];
        const confidenceClass = signal.confidence === 'yüksek' ? 'conf-high' : (signal.confidence === 'orta' ? 'conf-mid' : 'conf-low');

        const item = document.createElement('div');
        item.className = `signal-item ${itemConfig.className}`;
        item.innerHTML = `
            <div class="signal-item-header">
                <span class="signal-item-badge ${itemConfig.className}">${itemConfig.icon} ${signal.type}</span>
                <span class="signal-item-indicator">${signal.indicator}</span>
                <span class="signal-item-conf ${confidenceClass}">${signal.confidence}</span>
            </div>
            <p class="signal-item-desc">${signal.description}</p>
            <span class="signal-item-value">${signal.value}</span>
        `;
        signalItems.appendChild(item);
    });
}
