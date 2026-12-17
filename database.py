
import sqlite3
from datetime import datetime
from config import DATABASE_PATH


def get_connection():
    """Create a database connection."""
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    """Create the sensor readings table if it does not exist."""
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS sensor_readings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            temperature REAL NOT NULL,
            humidity REAL NOT NULL,
            air_quality REAL NOT NULL,
            light_intensity REAL NOT NULL,
            timestamp TEXT NOT NULL
        )
    """)

    connection.commit()
    connection.close()


def save_sensor_reading(data):
    """Save a new sensor reading."""
    connection = get_connection()

    connection.execute("""
        INSERT INTO sensor_readings (
            temperature,
            humidity,
            air_quality,
            light_intensity,
            timestamp
        )
        VALUES (?, ?, ?, ?, ?)
    """, (
        data["temperature"],
        data["humidity"],
        data["air_quality"],
        data["light_intensity"],
        datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    ))

    connection.commit()
    connection.close()


def get_latest_reading():
    """Get the latest sensor reading."""
    connection = get_connection()

    reading = connection.execute("""
        SELECT * FROM sensor_readings
        ORDER BY id DESC
        LIMIT 1
    """).fetchone()

    connection.close()

    return dict(reading) if reading else None


def get_sensor_history(limit=100):
    """Retrieve recent sensor readings."""
    connection = get_connection()

    readings = connection.execute("""
        SELECT * FROM sensor_readings
        ORDER BY id DESC
        LIMIT ?
    """, (limit,)).fetchall()

    connection.close()

    return [dict(reading) for reading in readings]


def get_total_readings():
    """Return the total number of stored readings."""
    connection = get_connection()

    result = connection.execute("""
        SELECT COUNT(*) AS total FROM sensor_readings
    """).fetchone()

    connection.close()

    return result["total"]
