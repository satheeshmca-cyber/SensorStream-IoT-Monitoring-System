
import random
from datetime import datetime


class SensorSimulator:
    """Simulates environmental IoT sensors."""

    def __init__(self):
        self.temperature = 27.0
        self.humidity = 55.0
        self.air_quality = 45.0
        self.light_intensity = 450.0

    def generate_readings(self):
        """Generate realistic changing sensor readings."""

        self.temperature += random.uniform(-0.8, 0.8)
        self.humidity += random.uniform(-2.0, 2.0)
        self.air_quality += random.uniform(-5.0, 5.0)
        self.light_intensity += random.uniform(-30.0, 30.0)

        # Keep readings within realistic simulation limits
        self.temperature = max(15, min(40, self.temperature))
        self.humidity = max(20, min(90, self.humidity))
        self.air_quality = max(0, min(200, self.air_quality))
        self.light_intensity = max(0, min(1200, self.light_intensity))

        return {
            "temperature": round(self.temperature, 2),
            "humidity": round(self.humidity, 2),
            "air_quality": round(self.air_quality, 2),
            "light_intensity": round(self.light_intensity, 2),
            "timestamp": datetime.now().strftime(
                "%Y-%m-%d %H:%M:%S"
            )
        }

    def get_sensor_status(self, readings):
        """Determine environmental sensor status."""

        alerts = []

        if readings["temperature"] > 35:
            alerts.append("High Temperature Warning")

        if readings["humidity"] > 75:
            alerts.append("High Humidity Warning")

        if readings["air_quality"] > 100:
            alerts.append("Poor Air Quality Warning")

        if readings["light_intensity"] < 100:
            alerts.append("Low Light Intensity Warning")

        return {
            "status": "Warning" if alerts else "Normal",
            "alerts": alerts
        }


# Create a reusable simulator instance
sensor_simulator = SensorSimulator()


def get_sensor_data():
    """Generate sensor readings for the application."""
    readings = sensor_simulator.generate_readings()
    status = sensor_simulator.get_sensor_status(readings)

    readings["status"] = status["status"]
    readings["alerts"] = status["alerts"]

    return readings
