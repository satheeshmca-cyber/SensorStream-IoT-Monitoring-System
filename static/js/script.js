
"use strict";

// ==========================================
// SensorStream - Frontend Controller
// ==========================================

const API = {
    latest: "/api/sensors/latest",
    history: "/api/sensors/history",
    stats: "/api/sensors/stats"
};

const UPDATE_INTERVAL = 3000;

let temperatureChart = null;
let humidityChart = null;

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

function formatNumber(value, decimals = 1) {
    const number = Number(value);
    return Number.isFinite(number) ? number.toFixed(decimals) : "--";
}

// ==========================================
// Fetch Latest Sensor Reading
// ==========================================

async function fetchLatestData() {
    try {
        const response = await fetch(API.latest, {
            method: "GET",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Sensor API returned " + response.status);
        }

        const data = await response.json();

        if (
            !data ||
            data.temperature === undefined ||
            data.humidity === undefined ||
            data.air_quality === undefined ||
            data.light_intensity === undefined
        ) {
            throw new Error("Invalid sensor data received");
        }

        updateSensorCards(data);
        updateLastUpdated(data.timestamp);
        updateCharts(data);

        return data;

    } catch (error) {
        console.error("Sensor data error:", error);
        setText("lastUpdated", "Connection error");
        return null;
    }
}

// ==========================================
// Update Sensor Cards
// ==========================================

function updateSensorCards(data) {
    setText("temperature", formatNumber(data.temperature, 2) + " °C");

    setText("humidity", formatNumber(data.humidity, 2) + " %");

    setText("airQuality", formatNumber(data.air_quality, 2) + " AQI");

    setText(
        "lightIntensity",
        formatNumber(data.light_intensity, 2) + " lux"
    );

    updateSensorStatus(data);
}

// ==========================================
// Sensor Status
// ==========================================

function updateSensorStatus(data) {
    const temperature = Number(data.temperature);
    const humidity = Number(data.humidity);
    const airQuality = Number(data.air_quality);
    const light = Number(data.light_intensity);

    setText(
        "temperatureStatus",
        temperature >= 18 && temperature <= 35 ? "Normal" : "Warning"
    );

    setText(
        "humidityStatus",
        humidity >= 30 && humidity <= 75 ? "Normal" : "Warning"
    );

    setText(
        "airQualityStatus",
        airQuality <= 100 ? "Normal" : "Warning"
    );

    setText(
        "lightIntensityStatus",
        light >= 100 ? "Normal" : "Warning"
    );

    const alerts = [];

    if (temperature > 35 || temperature < 18) {
        alerts.push("Temperature is outside the normal range.");
    }

    if (humidity > 75 || humidity < 30) {
        alerts.push("Humidity is outside the normal range.");
    }

    if (airQuality > 100) {
        alerts.push("Air quality warning detected.");
    }

    if (light < 100) {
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

    const count = alerts.length;

    setText("alertCount", count);

    if (count === 0) {
        container.innerHTML =
            '<div class="alert-item">All environmental readings are normal.</div>';
        return;
    }

    container.innerHTML = alerts.map(alert =>
        '<div class="alert-item">' + escapeHTML(alert) + '</div>'
    ).join("");
}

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
    setText("lastUpdated", timestamp || "Updated");
}

// ==========================================
// Charts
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
            Number(data.temperature)
        );
    }

    if (humidityChart) {
        addChartPoint(
            humidityChart,
            time,
            Number(data.humidity)
        );
    }
}

function addChartPoint(chart, label, value) {
    chart.data.labels.push(label);
    chart.data.datasets[0].data.push(value);

    // Keep only the latest 20 readings
    if (chart.data.labels.length > 20) {
        chart.data.labels.shift();
        chart.data.datasets[0].data.shift();
    }

    chart.update("none");
}

// ==========================================
// Load Sensor History
// ==========================================

async function loadSensorHistory() {
    try {
        const response = await fetch(API.history, {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("History API error");
        }

        const result = await response.json();

        const readings = Array.isArray(result)
            ? result
            : result.readings || result.data || [];

        const tableBody = getElement("historyTableBody");

        if (!tableBody) return;

        if (readings.length === 0) {
            tableBody.innerHTML =
                '<tr><td colspan="5">No sensor history available.</td></tr>';
            return;
        }

        tableBody.innerHTML = readings.map(reading => `
            <tr>
                <td>${escapeHTML(reading.timestamp || "")}</td>
                <td>${formatNumber(reading.temperature, 2)} °C</td>
                <td>${formatNumber(reading.humidity, 2)} %</td>
                <td>${formatNumber(reading.air_quality, 2)} AQI</td>
                <td>${formatNumber(reading.light_intensity, 2)} lux</td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("History loading error:", error);
    }
}

// ==========================================
// Dashboard Statistics
// ==========================================

async function loadStatistics() {
    try {
        const response = await fetch(API.stats, {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Statistics API error");
        }

        const stats = await response.json();

        setText(
            "totalReadings",
            stats.total_readings ??
            stats.total ??
            stats.count ??
            0
        );

    } catch (error) {
        console.error("Statistics error:", error);
    }
}

// ==========================================
// Application Initialization
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {
    console.log("SensorStream frontend initialized.");

    initializeCharts();

    // Immediately fetch current sensor readings
    await fetchLatestData();

    // Load statistics and history
"use strict";

// ==========================================
// SensorStream - Browser Sensor Simulator
// ==========================================

const UPDATE_INTERVAL = 3000;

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
    if (element) element.textContent = value;
}

function formatNumber(value, decimals = 2) {
    return Number(value).toFixed(decimals);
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
    setText("temperature", formatNumber(data.temperature) + " °C");
    setText("humidity", formatNumber(data.humidity) + " %");
    setText("airQuality", data.air_quality + " AQI");
    setText("lightIntensity", data.light_intensity + " lux");

    updateSensorStatus(data);
}

function updateSensorStatus(data) {
    const alerts = [];

    const checks = [
        ["temperatureStatus", data.temperature >= 18 && data.temperature <= 35],
        ["humidityStatus", data.humidity >= 30 && data.humidity <= 75],
        ["airQualityStatus", data.air_quality <= 100],
        ["lightIntensityStatus", data.light_intensity >= 100]
    ];

    checks.forEach(([id, normal]) => {
        setText(id, normal ? "Normal" : "Warning");
    });

    if (data.temperature < 18 || data.temperature > 35)
        alerts.push("Temperature is outside the normal range.");

    if (data.humidity < 30 || data.humidity > 75)
        alerts.push("Humidity is outside the normal range.");

    if (data.air_quality > 100)
        alerts.push("Air quality warning detected.");

    if (data.light_intensity < 100)
        alerts.push("Light intensity is too low.");

    displayAlerts(alerts);
}

// ==========================================
// Display Alerts
// ==========================================

function displayAlerts(alerts) {
    const container = getElement("alertsContainer");
    if (!container) return;

    setText("alertCount", alerts.length);

    container.innerHTML = alerts.length === 0
        ? '<div class="alert-item">All environmental readings are normal.</div>'
        : alerts.map(alert =>
            '<div class="alert-item">' + escapeHTML(alert) + '</div>'
        ).join("");
}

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
                animation: false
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
                animation: false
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
        addChartPoint(temperatureChart, time, data.temperature);
    }

    if (humidityChart) {
        addChartPoint(humidityChart, time, data.humidity);
    }
}

function addChartPoint(chart, label, value) {
    chart.data.labels.push(label);
    chart.data.datasets[0].data.push(value);

    if (chart.data.labels.length > 20) {
        chart.data.labels.shift();
        chart.data.datasets[0].data.shift();
    }

    chart.update("none");
}

// ==========================================
// Sensor History
// ==========================================

function updateHistory(data) {
    sensorHistory.unshift(data);

    if (sensorHistory.length > 20) {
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
// Main Sensor Update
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

    loadStatistics();
    loadSensorHistory();

    // Automatically refresh sensor readings
    setInterval(fetchLatestData, UPDATE_INTERVAL);

    // Refresh statistics and history periodically
    setInterval(loadStatistics, 10000);
    setInterval(loadSensorHistory, 15000);
});
