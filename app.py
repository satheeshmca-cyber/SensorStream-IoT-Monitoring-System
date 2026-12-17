
from flask import Flask, render_template, jsonify, request
from flask_cors import CORS

from config import APP_NAME, APP_VERSION
from database import (
    initialize_database,
    save_sensor_reading,
    get_latest_reading,
    get_sensor_history,
    get_total_readings
)
from sensor_simulator import get_sensor_data

import threading
import time

app = Flask(__name__)
app.config["SECRET_KEY"] = "sensorstream-development-key"

CORS(app)

# Prevent multiple background sensor threads
sensor_thread_started = False
sensor_thread_lock = threading.Lock()


def sensor_background_task():
    """Generate and store sensor readings continuously."""

    while True:
        try:
            reading = get_sensor_data()
            save_sensor_reading(reading)
            print("New sensor reading:", reading)

        except Exception as error:
            print("Sensor error:", error)

        time.sleep(3)


def start_sensor_thread():
    """Start the background sensor simulator only once."""

    global sensor_thread_started

    with sensor_thread_lock:
        if not sensor_thread_started:
            thread = threading.Thread(
                target=sensor_background_task,
                daemon=True
            )
            thread.start()
            sensor_thread_started = True


@app.route("/")
def dashboard():
    """Render the main dashboard."""
    return render_template(
        "index.html",
        app_name=APP_NAME,
        app_version=APP_VERSION
    )


@app.route("/history")
def history():
    """Render historical sensor data."""
    readings = get_sensor_history(100)

    return render_template(
        "history.html",
        readings=readings
    )


@app.route("/api/sensors/latest")
def latest_sensor_data():
    """Return the latest sensor reading."""

    reading = get_latest_reading()

    if reading is None:
        return jsonify({
            "message": "Waiting for sensor data"
        }), 404

    return jsonify(reading)


@app.route("/api/sensors/history")
def sensor_history():
    """Return sensor history as JSON."""

    try:
        limit = request.args.get("limit", default=100, type=int)
        limit = max(1, min(limit, 500))

        readings = get_sensor_history(limit)

        return jsonify({
            "total": len(readings),
            "readings": readings
        })

    except Exception as error:
        return jsonify({
            "error": str(error)
        }), 500


@app.route("/api/sensors/stats")
def sensor_statistics():
    """Return basic sensor statistics."""

    return jsonify({
        "total_readings": get_total_readings(),
        "application": APP_NAME,
        "version": APP_VERSION
    })


@app.route("/api/sensors/generate", methods=["POST"])
def generate_sensor_reading():
    """Generate a new reading manually."""

    reading = get_sensor_data()
    save_sensor_reading(reading)

    return jsonify({
        "message": "Sensor reading generated successfully",
        "reading": reading
    })


if __name__ == "__main__":
    initialize_database()
    start_sensor_thread()

    print("=" * 50)
    print(f"{APP_NAME} v{APP_VERSION}")
    print("IoT Environment Monitoring System")
    print("Server: http://127.0.0.1:5000")
    print("=" * 50)

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True,
        use_reloader=False
    )
