/**
 * Microplastics Dashboard JavaScript
 * Handles data visualization, interactions, and live updates
 */

// Sample data structure matching the XML schema
const sampleData = {
  "id": "s-20250914-001",
  "timestamp": "2025-09-14T10:34:00Z",
  "location": { "lat": 18.5204, "lng": 73.8567 },
  "sample": { "volume_ml": 10, "flowRate_ml_s": 1.2 },
  "concentration": { 
    "value": 2.76, 
    "confidence": 0.92, 
    "timeseries": [
      { "t": "10:30", "v": 2.1 },
      { "t": "10:31", "v": 2.3 },
      { "t": "10:32", "v": 2.5 },
      { "t": "10:33", "v": 2.7 },
      { "t": "10:34", "v": 2.8 }
    ]
  },
  "size_distribution": [
    { "min": 1, "max": 10, "count": 94 },
    { "min": 10, "max": 20, "count": 4 },
    { "min": 20, "max": 50, "count": 1.5 },
    { "min": 50, "max": 100, "count": 0.4 },
    { "min": 100, "max": 500, "count": 0.1 }
  ],
  "polymer_probabilities": [
    { "name": "PE", "prob": 0.67 },
    { "name": "PP", "prob": 0.72 },
    { "name": "PET", "prob": 0.44 },
    { "name": "PS", "prob": 0.15 },
    { "name": "PVC", "prob": 0.029 }
  ],
  "shape_distribution": [
    { "name": "Fragments", "prob": 0.627 },
    { "name": "Fibers", "prob": 0.43 },
    { "name": "Films", "prob": 0.247 },
    { "name": "Foams", "prob": 0.083 },
    { "name": "Beads", "prob": 0.034 }
  ],
  "ocean_concentrations": [
    { "name": "Atlantic", "value": 4.98 },
    { "name": "Pacific", "value": 0.34 },
    { "name": "Indian", "value": 0.34 },
    { "name": "Southern", "value": 0.04 },
    { "name": "Arctic", "value": 0.031 }
  ],
  "images": ["/img/s1_p01.jpg", "/img/s1_p02.jpg", "/img/s1_p03.jpg", "/img/s1_p04.jpg"],
  "metadata": { 
    "turbidity": 23, 
    "conductivity": 0.2,
    "wastewater_concentration": 4.09,
    "estuary_concentration": 102,
    "open_ocean_concentration": 0.1
  }
};

// Chart instances storage
const charts = {};

// Configuration
const config = {
  colors: {
    primary: '#41D87B',
    deep: '#083A3C',
    alert: '#FF6425',
    gradient: {
      primary: 'rgba(65, 216, 123, 0.1)',
      alert: 'rgba(255, 100, 37, 0.1)'
    }
  },
  updateInterval: 3000,
  theme: {
    font: "'Lexend Deca', system-ui, sans-serif",
    fontSize: 12
  }
};

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', function() {
  initializeNavigation();
  initializeOverviewCharts();
  updateUI(sampleData);
  initializeLiveUpdates();
  initializeExportFunctionality();
  initializeModalHandlers();
});

// Navigation between views
function initializeNavigation() {
  const navButtons = document.querySelectorAll('.nav-btn');
  const overviewView = document.getElementById('overview-view');
  
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const viewId = btn.id.replace('nav-', '');
      
      // Only handle overview button since analysis and glossary are separate pages
      if (viewId === 'overview') {
        // Update active nav button
        navButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Show overview view
        if (overviewView) overviewView.classList.remove('hidden');
      }
    });
  });
}

// Initialize Overview charts
function initializeOverviewCharts() {
  initializeConcentrationSparkline();
  initializeSizeDistribution();
  initializeTimeSeries();
  initializeSpatialHeatmap();
}

// Concentration sparkline chart
function initializeConcentrationSparkline() {
  const ctx = document.getElementById('concentrationSparkline');
  if (!ctx) return;
  
  charts.sparkline = new Chart(ctx, {
    type: 'line',
    data: {
      labels: sampleData.concentration.timeseries.map(d => d.t),
      datasets: [{
        data: sampleData.concentration.timeseries.map(d => d.v),
        borderColor: config.colors.primary,
        backgroundColor: config.colors.gradient.primary,
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { display: false },
        y: { display: false }
      },
      elements: {
        point: { radius: 0 }
      }
    }
  });
}

// Size distribution histogram
function initializeSizeDistribution() {
  const ctx = document.getElementById('sizeDistChart');
  if (!ctx) return;
  
  charts.sizeDistribution = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: sampleData.size_distribution.map(d => `${d.min}-${d.max}µm`),
      datasets: [{
        data: sampleData.size_distribution.map(d => d.count),
        backgroundColor: config.colors.primary,
        borderRadius: 4,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { 
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => `Count: ${context.parsed.y} particles`
          }
        }
      },
      scales: {
        x: { 
          ticks: { font: { size: 10 }, color: '#6b7280' }
        },
        y: { 
          ticks: { font: { size: 10 }, color: '#6b7280' }
        }
      }
    }
  });
}

// Main time series chart
function initializeTimeSeries() {
  const ctx = document.getElementById('timeSeriesChart');
  if (!ctx) return;
  
  // Generate more data points for demonstration
  const timeData = generateTimeSeriesData(24);
  
  charts.timeSeries = new Chart(ctx, {
    type: 'line',
    data: {
      labels: timeData.labels,
      datasets: [{
        label: 'Concentration (particles/L)',
        data: timeData.values,
        borderColor: config.colors.primary,
        backgroundColor: config.colors.gradient.primary,
        borderWidth: 2.5,
        fill: true,
        tension: 0.3,
        pointRadius: 3,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(3, 10, 18, 0.95)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderRadius: 8,
          padding: 8
        }
      },
      scales: {
        x: { 
          ticks: { font: { size: 11 }, color: '#6b7280' },
          grid: { color: 'rgba(107, 114, 128, 0.1)' }
        },
        y: { 
          ticks: { font: { size: 11 }, color: '#6b7280' },
          grid: { color: 'rgba(107, 114, 128, 0.1)' }
        }
      },
      interaction: {
        intersect: false,
        mode: 'index'
      }
    }
  });
}

// Spatial heatmap placeholder
function initializeSpatialHeatmap() {
  const ctx = document.getElementById('spatialHeatmap');
  if (!ctx) return;
  
  const heatmapData = generateHeatmapData();
  
  charts.spatialHeatmap = new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: [{
        label: 'Sample Points',
        data: heatmapData,
        backgroundColor: function(context) {
          const value = context.parsed.y;
          const alpha = Math.min(value / 2000, 1);
          return `rgba(65, 216, 123, ${alpha})`;
        },
        borderColor: config.colors.primary,
        pointRadius: function(context) {
          return Math.max(context.parsed.y / 200, 3);
        }
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => `Concentration: ${context.parsed.y} particles/L`
          }
        }
      },
      scales: {
        x: { 
          title: { display: true, text: 'Longitude', color: '#6b7280' },
          ticks: { color: '#6b7280' }
        },
        y: { 
          title: { display: true, text: 'Latitude', color: '#6b7280' },
          ticks: { color: '#6b7280' }
        }
      }
    }
  });
}

// Initialize Analysis charts (called when analysis view is shown)
function initializeAnalysisCharts() {
  if (charts.multiSensor) return; // Already initialized
  
  initializeMultiSensorChart();
  initializePatternCharts();
  initializeCorrelationMatrix();
  initializeTemporalHeatmap();
  initializeSizePolymerChart();
  updateSeriesStats();
}

// Multi-sensor trends chart
function initializeMultiSensorChart() {
  const ctx = document.getElementById('multiSensorChart');
  if (!ctx) return;
  
  const sensorData = generateMultiSensorData();
  
  charts.multiSensor = new Chart(ctx, {
    type: 'line',
    data: {
      labels: sensorData.labels,
      datasets: [
        {
          label: 'Sensor A',
          data: sensorData.sensorA,
          borderColor: config.colors.primary,
          backgroundColor: config.colors.gradient.primary,
          borderWidth: 2.5,
          fill: false,
          tension: 0.3
        },
        {
          label: 'Sensor B',
          data: sensorData.sensorB,
          borderColor: config.colors.alert,
          backgroundColor: config.colors.gradient.alert,
          borderWidth: 2,
          fill: false,
          tension: 0.3
        },
        {
          label: 'Sensor C',
          data: sensorData.sensorC,
          borderColor: config.colors.deep,
          backgroundColor: 'rgba(8, 58, 60, 0.1)',
          borderWidth: 2,
          fill: false,
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { 
          position: 'top',
          labels: { font: { family: config.theme.font } }
        }
      },
      scales: {
        x: { 
          ticks: { color: '#6b7280' },
          grid: { color: 'rgba(107, 114, 128, 0.1)' }
        },
        y: { 
          ticks: { color: '#6b7280' },
          grid: { color: 'rgba(107, 114, 128, 0.1)' }
        }
      }
    }
  });
  
  // Initialize sensor toggles
  initializeSensorToggles();
}

// Pattern and anomaly charts
function initializePatternCharts() {
  // Pattern tiles chart
  const patternCtx = document.getElementById('patternChart');
  if (patternCtx) {
    const patternData = generatePatternData();
    
    charts.patterns = new Chart(patternCtx, {
      type: 'scatter',
      data: {
        datasets: [{
          label: 'Detected Patterns',
          data: patternData,
          backgroundColor: function(context) {
            const score = context.parsed.y;
            return score > 0.7 ? config.colors.alert : config.colors.primary;
          },
          pointRadius: function(context) {
            return context.parsed.y * 8 + 3;
          }
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => `Pattern Score: ${context.parsed.y.toFixed(2)}`
            }
          }
        },
        scales: {
          x: { title: { display: true, text: 'Time (hours)' } },
          y: { title: { display: true, text: 'Anomaly Score' } }
        }
      }
    });
  }
  
  // Anomaly score time series
  const anomalyCtx = document.getElementById('anomalyScoreChart');
  if (anomalyCtx) {
    const anomalyData = generateAnomalyData();
    
    charts.anomaly = new Chart(anomalyCtx, {
      type: 'line',
      data: {
        labels: anomalyData.labels,
        datasets: [{
          label: 'Anomaly Score',
          data: anomalyData.scores,
          borderColor: config.colors.alert,
          backgroundColor: config.colors.gradient.alert,
          borderWidth: 2,
          fill: true,
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { title: { display: true, text: 'Time' } },
          y: { 
            title: { display: true, text: 'Score' },
            min: 0,
            max: 1
          }
        }
      }
    });
  }
}

// Correlation matrix chart
function initializeCorrelationMatrix() {
  const ctx = document.getElementById('correlationMatrix');
  if (!ctx) return;
  
  const matrixData = generateCorrelationData();
  
  charts.correlation = new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: [{
        label: 'Correlations',
        data: matrixData.data,
        backgroundColor: function(context) {
          const value = context.parsed.v;
          if (value > 0) {
            return `rgba(65, 216, 123, ${Math.abs(value)})`;
          } else {
            return `rgba(8, 58, 60, ${Math.abs(value)})`;
          }
        },
        pointRadius: 15
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => {
              const point = context.parsed;
              const xVar = matrixData.variables[point.x];
              const yVar = matrixData.variables[point.y];
              return `${xVar} vs ${yVar}: ${point.v.toFixed(2)}`;
            }
          }
        }
      },
      scales: {
        x: { 
          type: 'linear',
          min: 0,
          max: matrixData.variables.length - 1,
          ticks: {
            callback: function(value) {
              return matrixData.variables[value] || '';
            }
          }
        },
        y: { 
          type: 'linear',
          min: 0,
          max: matrixData.variables.length - 1,
          ticks: {
            callback: function(value) {
              return matrixData.variables[value] || '';
            }
          }
        }
      }
    }
  });
  
  updateCorrelationInsights(matrixData);
}

// Temporal heatmap chart
function initializeTemporalHeatmap() {
  const ctx = document.getElementById('temporalHeatmap');
  if (!ctx) return;
  
  const heatmapData = generateTemporalHeatmapData();
  
  charts.temporalHeatmap = new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: [{
        label: 'Size Distribution by Hour',
        data: heatmapData.data,
        backgroundColor: function(context) {
          const intensity = context.parsed.v;
          return `rgba(65, 216, 123, ${intensity})`;
        },
        pointRadius: 12
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => {
              const point = context.parsed;
              return `Hour ${point.x}: ${heatmapData.sizeBins[point.y]} - Intensity: ${point.v.toFixed(2)}`;
            }
          }
        }
      },
      scales: {
        x: { 
          title: { display: true, text: 'Hour of Day' },
          min: 0,
          max: 23
        },
        y: { 
          title: { display: true, text: 'Size Bin' },
          min: 0,
          max: heatmapData.sizeBins.length - 1,
          ticks: {
            callback: function(value) {
              return heatmapData.sizeBins[value] || '';
            }
          }
        }
      }
    }
  });
}

// Size vs Polymer analysis chart
function initializeSizePolymerChart() {
  const ctx = document.getElementById('sizePolymerChart');
  if (!ctx) return;
  
  const bubbleData = generateSizePolymerData();
  
  charts.sizePolymer = new Chart(ctx, {
    type: 'bubble',
    data: {
      datasets: bubbleData.datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { 
          position: 'top',
          labels: { usePointStyle: true }
        }
      },
      scales: {
        x: { 
          title: { display: true, text: 'Particle Size (µm)' },
          type: 'logarithmic'
        },
        y: { 
          title: { display: true, text: 'Polymer Probability' },
          min: 0,
          max: 1
        }
      }
    }
  });
}

// Update UI with new data
function updateUI(data) {
  updateConcentrationCard(data);
  updatePolymerBars(data);
  updateParticleGallery(data);
  updateAlerts(data);
  updateSampleInfo(data);
}

// Update concentration card values
function updateConcentrationCard(data) {
  const valueEl = document.getElementById('concentration-value');
  const confidenceEl = document.getElementById('concentration-confidence');
  const volumeEl = document.getElementById('sample-volume');
  const flowEl = document.getElementById('sample-flow');
  
  if (valueEl) valueEl.textContent = data.concentration.value.toLocaleString();
  if (confidenceEl) confidenceEl.textContent = `${Math.round(data.concentration.confidence * 100)}% confidence`;
  if (volumeEl) volumeEl.textContent = data.sample.volume_ml;
  if (flowEl) flowEl.textContent = data.sample.flowRate_ml_s;
}

// Update polymer probability bars
function updatePolymerBars(data) {
  const container = document.getElementById('polymer-list');
  if (!container) return;
  
  container.innerHTML = '';
  
  data.polymer_probabilities.forEach(polymer => {
    const barEl = document.createElement('div');
    barEl.className = 'polymer-bar';
    barEl.innerHTML = `
      <span class="polymer-label">${polymer.name}</span>
      <div class="polymer-progress">
        <div class="polymer-progress-fill" style="width: ${polymer.prob * 100}%"></div>
      </div>
      <span class="polymer-confidence">${Math.round(polymer.prob * 100)}%</span>
    `;
    container.appendChild(barEl);
  });
}

// Update particle gallery
function updateParticleGallery(data) {
  const gallery = document.getElementById('particle-gallery');
  if (!gallery) return;
  
  gallery.innerHTML = '';
  
  data.images.forEach((img, index) => {
    const thumbEl = document.createElement('div');
    thumbEl.className = 'particle-thumb';
    thumbEl.innerHTML = `
      <svg class="particle-placeholder" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none"/>
        <circle cx="12" cy="12" r="3" fill="currentColor"/>
      </svg>
    `;
    thumbEl.addEventListener('click', () => openParticleModal(data.id, index));
    gallery.appendChild(thumbEl);
  });
}

// Update alerts
function updateAlerts(data) {
  const alertsList = document.getElementById('alerts-list');
  if (!alertsList) return;
  
  // Generate sample alerts based on data
  const alerts = generateAlerts(data);
  alertsList.innerHTML = '';
  
  alerts.forEach(alert => {
    const alertEl = document.createElement('div');
    alertEl.className = 'alert-item';
    alertEl.innerHTML = `
      <svg class="alert-icon" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L2 7v10c0 5.55 3.84 9.95 9 11c5.16-1.05 9-5.45 9-11V7l-10-5z"/>
      </svg>
      <div class="alert-content">
        <div class="alert-title">${alert.title}</div>
        <div class="alert-desc">${alert.description}</div>
      </div>
    `;
    alertsList.appendChild(alertEl);
  });
}

// Export functionality
function initializeExportFunctionality() {
  const exportBtn = document.getElementById('exportCSV');
  if (exportBtn) {
    exportBtn.addEventListener('click', exportData);
  }
}

function exportData() {
  const csvData = convertToCSV(sampleData);
  downloadCSV(csvData, `microplastics-data-${new Date().toISOString().split('T')[0]}.csv`);
}

function convertToCSV(data) {
  const headers = ['Timestamp', 'Concentration', 'Confidence', 'Volume', 'Flow Rate', 'Turbidity', 'Conductivity'];
  const rows = [headers.join(',')];
  
  rows.push([
    data.timestamp,
    data.concentration.value,
    data.concentration.confidence,
    data.sample.volume_ml,
    data.sample.flowRate_ml_s,
    data.metadata.turbidity,
    data.metadata.conductivity
  ].join(','));
  
  return rows.join('\n');
}

function downloadCSV(csvData, filename) {
  const blob = new Blob([csvData], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('hidden', '');
  a.setAttribute('href', url);
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// Modal handlers
function initializeModalHandlers() {
  const modal = document.getElementById('particleModal');
  const closeBtn = document.getElementById('closeModal');
  
  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
    
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
      }
    });
  }
}

function openParticleModal(sampleId, particleIndex) {
  const modal = document.getElementById('particleModal');
  const content = document.getElementById('particleContent');
  
  if (modal && content) {
    content.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 class="font-semibold text-deep mb-3">Particle Image</h4>
          <div class="bg-gray-100 rounded-lg h-48 flex items-center justify-center">
            <svg class="w-16 h-16 text-gray-400" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none"/>
              <circle cx="12" cy="12" r="3" fill="currentColor"/>
            </svg>
          </div>
        </div>
        <div>
          <h4 class="font-semibold text-deep mb-3">Particle Metadata</h4>
          <div class="space-y-2 text-sm">
            <div><strong>Sample ID:</strong> ${sampleId}</div>
            <div><strong>Particle:</strong> #${particleIndex + 1}</div>
            <div><strong>Size:</strong> ${15 + Math.random() * 50}µm</div>
            <div><strong>Polymer:</strong> ${sampleData.polymer_probabilities[0].name}</div>
            <div><strong>Confidence:</strong> ${Math.round(Math.random() * 30 + 70)}%</div>
          </div>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
  }
}

// Live updates simulation
function initializeLiveUpdates() {
  setInterval(() => {
    // Simulate data updates
    const newValue = sampleData.concentration.value + (Math.random() - 0.5) * 100;
    sampleData.concentration.value = Math.max(0, Math.round(newValue));
    
    // Update sparkline data
    const newTimepoint = {
      t: new Date().toLocaleTimeString().slice(0, 5),
      v: sampleData.concentration.value
    };
    
    sampleData.concentration.timeseries.push(newTimepoint);
    if (sampleData.concentration.timeseries.length > 10) {
      sampleData.concentration.timeseries.shift();
    }
    
    // Update UI
    updateConcentrationCard(sampleData);
    
    // Update charts
    if (charts.sparkline) {
      charts.sparkline.data.labels = sampleData.concentration.timeseries.map(d => d.t);
      charts.sparkline.data.datasets[0].data = sampleData.concentration.timeseries.map(d => d.v);
      charts.sparkline.update('none');
    }
  }, config.updateInterval);
}

// Sensor toggle functionality
function initializeSensorToggles() {
  const toggles = document.querySelectorAll('.sensor-toggle');
  toggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('active');
      const sensor = toggle.dataset.sensor;
      const datasetIndex = sensor === 'A' ? 0 : sensor === 'B' ? 1 : 2;
      
      if (charts.multiSensor) {
        charts.multiSensor.data.datasets[datasetIndex].hidden = !toggle.classList.contains('active');
        charts.multiSensor.update();
        updateSeriesStats();
      }
    });
  });
}

// Helper functions for data generation
function generateTimeSeriesData(hours) {
  const labels = [];
  const values = [];
  const baseValue = 1200;
  
  for (let i = 0; i < hours; i++) {
    labels.push(`${i}:00`);
    values.push(baseValue + Math.sin(i * 0.5) * 300 + Math.random() * 200);
  }
  
  return { labels, values };
}

function generateHeatmapData() {
  const data = [];
  for (let i = 0; i < 20; i++) {
    data.push({
      x: 73.8 + Math.random() * 0.1,
      y: 18.5 + Math.random() * 0.1,
      v: Math.random() * 2000
    });
  }
  return data;
}

function generateMultiSensorData() {
  const labels = [];
  const sensorA = [];
  const sensorB = [];
  const sensorC = [];
  
  for (let i = 0; i < 24; i++) {
    labels.push(`${i}:00`);
    sensorA.push(1200 + Math.sin(i * 0.3) * 200 + Math.random() * 100);
    sensorB.push(1000 + Math.cos(i * 0.4) * 250 + Math.random() * 120);
    sensorC.push(1100 + Math.sin(i * 0.2) * 180 + Math.random() * 90);
  }
  
  return { labels, sensorA, sensorB, sensorC };
}

function generatePatternData() {
  const data = [];
  for (let i = 0; i < 50; i++) {
    data.push({
      x: Math.random() * 24,
      y: Math.random()
    });
  }
  return data;
}

function generateAnomalyData() {
  const labels = [];
  const scores = [];
  
  for (let i = 0; i < 24; i++) {
    labels.push(`${i}:00`);
    scores.push(Math.random() * 0.5 + (i > 6 && i < 9 ? 0.4 : 0.1));
  }
  
  return { labels, scores };
}

function generateCorrelationData() {
  const variables = ['Concentration', 'Turbidity', 'Conductivity', 'Flow Rate', 'Volume', 'PE Prob'];
  const data = [];
  
  for (let i = 0; i < variables.length; i++) {
    for (let j = 0; j < variables.length; j++) {
      data.push({
        x: i,
        y: j,
        v: i === j ? 1 : (Math.random() - 0.5) * 2
      });
    }
  }
  
  return { variables, data };
}

function generateTemporalHeatmapData() {
  const sizeBins = ['10-20µm', '20-50µm', '50-100µm', '100-500µm'];
  const data = [];
  
  for (let hour = 0; hour < 24; hour++) {
    for (let bin = 0; bin < sizeBins.length; bin++) {
      data.push({
        x: hour,
        y: bin,
        v: Math.random() * (hour > 6 && hour < 20 ? 1 : 0.3)
      });
    }
  }
  
  return { sizeBins, data };
}

function generateSizePolymerData() {
  const polymers = [
    { name: 'PE', color: '#41D87B' },
    { name: 'PP', color: '#FF6425' },
    { name: 'PET', color: '#083A3C' },
    { name: 'PS', color: '#6b7280' }
  ];
  
  return {
    datasets: polymers.map(polymer => ({
      label: polymer.name,
      data: Array.from({ length: 20 }, () => ({
        x: Math.random() * 500 + 10,
        y: Math.random(),
        r: Math.random() * 15 + 5
      })),
      backgroundColor: polymer.color
    }))
  };
}

function generateAlerts(data) {
  const alerts = [];
  
  if (data.concentration.value > 1500) {
    alerts.push({
      title: 'High Concentration Alert',
      description: 'Particle concentration exceeds threshold (1500 particles/L)'
    });
  }
  
  if (data.metadata.turbidity > 25) {
    alerts.push({
      title: 'Turbidity Warning',
      description: 'Water turbidity may affect measurement accuracy'
    });
  }
  
  return alerts;
}

function updateSeriesStats() {
  const statsContainer = document.getElementById('series-stats');
  if (!statsContainer) return;
  
  const stats = [
    { label: 'Sensor A Avg', value: '1,245 p/L', color: '#41D87B' },
    { label: 'Sensor B Avg', value: '1,156 p/L', color: '#FF6425' },
    { label: 'Sensor C Avg', value: '1,198 p/L', color: '#083A3C' }
  ];
  
  statsContainer.innerHTML = stats.map(stat => `
    <div class="series-stat">
      <div class="stat-label" style="color: ${stat.color}">${stat.label}</div>
      <div class="stat-value">${stat.value}</div>
    </div>
  `).join('');
}

function updateCorrelationInsights(matrixData) {
  const insightsContainer = document.getElementById('correlation-insights');
  if (!insightsContainer) return;
  
  const insights = [
    { value: '0.78', desc: 'Strong positive correlation between concentration and turbidity' },
    { value: '-0.45', desc: 'Moderate negative correlation with flow rate' },
    { value: '0.62', desc: 'Polymer type shows size dependency' }
  ];
  
  insightsContainer.innerHTML = insights.map(insight => `
    <div class="correlation-insight">
      <div class="correlation-value">${insight.value}</div>
      <div class="correlation-desc">${insight.desc}</div>
    </div>
  `).join('');
}

// Global function for analysis page
window.initializeAnalysisCharts = initializeAnalysisCharts;
