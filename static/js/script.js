
"use strict";

// ==========================================
// SensorStream - Browser Sensor Simulator
// ==========================================

const UPDATE_INTERVAL = 3000;
const MAX_HISTORY = 20;

let temperatureChart = null;
let humidityChart = null;

let sensorHistory = [];
let totalReadings = 0;

// ==========================================
// DOM Helpers
// ==========================================

function getElement(id) {
    return document.getElementById(id);
}

function setText(id, value) {
    const element = getElement(id);

    if (element) {
        element.textContent = value;
    }
}

function formatNumber(value, decimals = 2) {
    const number = Number(value);

    return Number.isFinite(number)
        ? number.toFixed(decimals)
        : "--";
}

// ==========================================
// Generate Simulated Sensor Data
// ==========================================

function generateSensorData() {
    return {
        temperature: Number((24 + Math.random() * 7).toFixed(2)),
        humidity: Number((40 + Math.random() * 30).toFixed(2)),
        air_quality: Math.floor(35 + Math.random() * 55),
        light_intensity: Math.floor(150 + Math.random() * 650),
        timestamp: new Date().toLocaleTimeString()
    };
}

// ==========================================
// Update Sensor Cards
// ==========================================

function updateSensorCards(data) {
    setText(
        "temperature",
        formatNumber(data.temperature) + " °C"
    );

    setText(
        "humidity",
        formatNumber(data.humidity) + " %"
    );

    setText(
        "airQuality",
        data.air_quality + " AQI"
    );

    setText(
        "lightIntensity",
        data.light_intensity + " lux"
    );

    updateSensorStatus(data);
}

// ==========================================
// Sensor Status and Alerts
// ==========================================

function updateSensorStatus(data) {
    const alerts = [];

    const checks = [
        [
            "temperatureStatus",
            data.temperature >= 18 && data.temperature <= 35
        ],
        [
            "humidityStatus",
            data.humidity >= 30 && data.humidity <= 75
        ],
        [
            "airQualityStatus",
            data.air_quality <= 100
        ],
        [
            "lightIntensityStatus",
            data.light_intensity >= 100
        ]
    ];

    checks.forEach(([id, normal]) => {
        setText(id, normal ? "Normal" : "Warning");
    });

    if (data.temperature < 18 || data.temperature > 35) {
        alerts.push("Temperature is outside the normal range.");
    }

    if (data.humidity < 30 || data.humidity > 75) {
        alerts.push("Humidity is outside the normal range.");
    }

    if (data.air_quality > 100) {
        alerts.push("Air quality warning detected.");
    }

    if (data.light_intensity < 100) {
        alerts.push("Light intensity is too low.");
    }

    displayAlerts(alerts);
}

// ==========================================
// Display Alerts
// ==========================================

function displayAlerts(alerts) {
    const container = getElement("alertsContainer");

    if (!container) return;

    setText("alertCount", alerts.length);

    if (alerts.length === 0) {
        container.innerHTML =
            '<div class="alert-item">All environmental readings are normal.</div>';

        return;
    }

    container.innerHTML = alerts.map(alert =>
        '<div class="alert-item">' +
        escapeHTML(alert) +
        '</div>'
    ).join("");
}

// ==========================================
// Escape HTML
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// ==========================================
// Last Updated
// ==========================================

function updateLastUpdated(timestamp) {
    setText("lastUpdated", timestamp);
}

// ==========================================
// Initialize Charts
// ==========================================

function initializeCharts() {
    if (typeof Chart === "undefined") {
        console.warn("Chart.js is not loaded.");
        return;
    }

    const temperatureCanvas = getElement("temperatureChart");
    const humidityCanvas = getElement("humidityChart");

    if (temperatureCanvas) {
        temperatureChart = new Chart(temperatureCanvas, {
            type: "line",

            data: {
                labels: [],

                datasets: [{
                    label: "Temperature °C",
                    data: [],
                    borderColor: "#ef6c57",
                    backgroundColor: "rgba(239,108,87,0.12)",
                    fill: true,
                    tension: 0.4
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: false,

                scales: {
                    y: {
                        beginAtZero: false
                    }
                }
            }
        });
    }

    if (humidityCanvas) {
        humidityChart = new Chart(humidityCanvas, {
            type: "line",

            data: {
                labels: [],

                datasets: [{
                    label: "Humidity %",
                    data: [],
                    borderColor: "#3b82f6",
                    backgroundColor: "rgba(59,130,246,0.12)",
                    fill: true,
                    tension: 0.4
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: false,

                scales: {
                    y: {
                        beginAtZero: false
                    }
                }
            }
        });
    }
}

// ==========================================
// Update Charts
// ==========================================

function updateCharts(data) {
    const time = new Date().toLocaleTimeString();

    if (temperatureChart) {
        addChartPoint(
            temperatureChart,
            time,
            data.temperature
        );
    }

    if (humidityChart) {
        addChartPoint(
            humidityChart,
            time,
            data.humidity
        );
    }
}

function addChartPoint(chart, label, value) {
    chart.data.labels.push(label);
    chart.data.datasets[0].data.push(value);

    if (chart.data.labels.length > MAX_HISTORY) {
        chart.data.labels.shift();
        chart.data.datasets[0].data.shift();
    }

    chart.update("none");
}

// ==========================================
// Update Sensor History
// ==========================================

function updateHistory(data) {
    sensorHistory.unshift(data);

    if (sensorHistory.length > MAX_HISTORY) {
        sensorHistory.pop();
    }

    const tableBody = getElement("historyTableBody");

    if (!tableBody) return;

    tableBody.innerHTML = sensorHistory.map(reading => `
        <tr>
            <td>${escapeHTML(reading.timestamp)}</td>
            <td>${formatNumber(reading.temperature)} °C</td>
            <td>${formatNumber(reading.humidity)} %</td>
            <td>${reading.air_quality} AQI</td>
            <td>${reading.light_intensity} lux</td>
        </tr>
    `).join("");
}

// ==========================================
// Update Statistics
// ==========================================

function updateStatistics() {
    totalReadings++;

    setText("totalReadings", totalReadings);
}

// ==========================================
// Main Dashboard Update
// ==========================================

function updateDashboard() {
    const data = generateSensorData();

    updateSensorCards(data);
    updateLastUpdated(data.timestamp);
    updateCharts(data);
    updateHistory(data);
    updateStatistics();

    console.log("New simulated sensor reading:", data);
}

// ==========================================
// Application Initialization
// ==========================================

document.addEventListener("DOMContentLoaded", function () {
    console.log("SensorStream initialized.");

    initializeCharts();

    updateDashboard();

    setInterval(updateDashboard, UPDATE_INTERVAL);
});
