
import os

# Project base directory
BASE_DIR = os.path.abspath(os.path.dirname(__file__))

# Database configuration
DATABASE_PATH = os.path.join(BASE_DIR, "sensor_data.db")

# Flask configuration
SECRET_KEY = "sensorstream-development-key"
DEBUG = True

# Sensor update interval (seconds)
SENSOR_UPDATE_INTERVAL = 3

# Sensor alert thresholds
TEMPERATURE_MIN = 18
TEMPERATURE_MAX = 35

HUMIDITY_MIN = 30
HUMIDITY_MAX = 75

AIR_QUALITY_MAX = 100

LIGHT_INTENSITY_MIN = 100
LIGHT_INTENSITY_MAX = 1000

# Dashboard configuration
APP_NAME = "SensorStream"
APP_VERSION = "1.0.0"
