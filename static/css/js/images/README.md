# SensorStream – Real-Time IoT Environment Monitoring System

## Project Overview

SensorStream is a real-time environment monitoring web application built using Python and Flask. It simulates IoT sensor readings and displays environmental information through an interactive dashboard.

**Note:** This project currently uses simulated sensor data. No physical ESP32 board or sensors are connected.

## Features

- Real-time simulated temperature monitoring
- Humidity monitoring
- Air quality monitoring
- Light intensity monitoring
- Interactive dashboard with charts
- Sensor reading history
- SQLite database storage
- Automatic sensor data updates
- Responsive web interface

## Technologies Used

- Python
- Flask
- Flask-CORS
- SQLite
- HTML5
- CSS3
- JavaScript
- Chart.js

## Project Structure

```text
SensorStream/
├── app.py
├── sensor_simulator.py
├── database.py
├── config.py
├── requirements.txt
├── README.md
├── templates/
│   ├── index.html
│   └── history.html
└── static/
    ├── css/
    │   └── style.css
    ├── js/
    │   └── script.js
    └── images/
```

## Installation and Setup

### 1. Clone or Download the Project

Download the project and open the SensorStream folder in Visual Studio Code.

### 2. Create a Virtual Environment

```bash
py -m venv venv
```

### 3. Activate the Virtual Environment

```bash
venv\Scripts\activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the Application

```bash
python app.py
```

### 6. Open the Dashboard

Open your browser and visit:

http://127.0.0.1:5000

The SQLite database file is created automatically when the application starts.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/sensors/latest` | Get the latest sensor reading |
| GET | `/api/sensors/history` | Retrieve sensor history |
| GET | `/api/sensors/stats` | Get monitoring statistics |
| POST | `/api/sensors/generate` | Generate a new simulated reading |

## Future Improvements

- ESP32 hardware integration
- Physical temperature and humidity sensors
- Live IoT data transmission
- User authentication
- Email or notification alerts
- Cloud database integration

## Developer

**Project:** SensorStream  
**Version:** 1.0.0  
**Category:** IoT / Python / Web Development