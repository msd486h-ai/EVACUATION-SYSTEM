/**
 * Smart Fire Evacuation - ESP32 Arduino Sketch
 *
 * Reads sensor data and sends JSON over MQTT (WiFi) every 2 seconds.
 * Falls back to serial output if MQTT is not configured.
 *
 * Sensor configuration:
 *   - 3x DHT22 Temperature Sensors  -> GPIO 4, 16, 17
 *   - 6x Flame Sensors (digital)    -> GPIO 25, 26, 27, 32, 33, 14
 *   - 6x Smoke Detectors (analog)   -> GPIO 34, 35, 36, 39, 13, 12
 *
 * MQTT Topics:
 *   fire/sensors  – sensor readings (published by ESP32)
 *   fire/status   – device online/offline (LWT)
 *   fire/commands – server-to-device commands (subscribed by ESP32)
 */

#include <ArduinoJson.h>
#include <DHT.h>
#include <WiFi.h>
#include <PubSubClient.h>

// ─── WiFi Configuration ──────────────────────────────────────────────────────

const char* WIFI_SSID     = "YOUR_WIFI_SSID";       // <-- Change to your WiFi name
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";   // <-- Change to your WiFi password

// ─── MQTT Configuration ─────────────────────────────────────────────────────

const char* MQTT_BROKER   = "192.168.1.100";  // <-- Your PC's IP (or broker IP)
const int   MQTT_PORT     = 1883;
const char* MQTT_USER     = "";                // <-- Broker username (leave empty if none)
const char* MQTT_PASS     = "";                // <-- Broker password (leave empty if none)
const char* MQTT_CLIENT_ID = "esp32-fire-sensor";

// MQTT Topics
const char* TOPIC_SENSORS  = "fire/sensors";
const char* TOPIC_STATUS   = "fire/status";
const char* TOPIC_COMMANDS = "fire/commands";

// ─── Pin Definitions ─────────────────────────────────────────────────────────

// 3 Temperature Sensors (DHT22)
#define TEMP1_PIN          4       // DHT22 #1 data pin
#define TEMP2_PIN          16      // DHT22 #2 data pin
#define TEMP3_PIN          17      // DHT22 #3 data pin
#define DHT_TYPE           DHT22   // DHT22 (AM2302)

// 6 Flame Sensors (digital output: 0 = flame detected, 1 = no flame)
#define FLAME1_PIN         25      // Flame sensor #1
#define FLAME2_PIN         26      // Flame sensor #2
#define FLAME3_PIN         27      // Flame sensor #3
#define FLAME4_PIN         32      // Flame sensor #4
#define FLAME5_PIN         33      // Flame sensor #5
#define FLAME6_PIN         14      // Flame sensor #6

// 6 Smoke Detectors (analog output: 0-4095)
#define SMOKE1_PIN         34      // Smoke detector #1 analog pin
#define SMOKE2_PIN         35      // Smoke detector #2 analog pin
#define SMOKE3_PIN         36      // Smoke detector #3 analog pin
#define SMOKE4_PIN         39      // Smoke detector #4 analog pin
#define SMOKE5_PIN         13      // Smoke detector #5 analog pin
#define SMOKE6_PIN         12      // Smoke detector #6 analog pin

// ─── Calibration Values ──────────────────────────────────────────────────────

#define SMOKE_BASELINE     0       // Baseline ADC reading in clean air

// ─── Objects ──────────────────────────────────────────────────────────────────

DHT dht1(TEMP1_PIN, DHT_TYPE);
DHT dht2(TEMP2_PIN, DHT_TYPE);
DHT dht3(TEMP3_PIN, DHT_TYPE);

WiFiClient espClient;
PubSubClient mqtt(espClient);

// ─── Globals ──────────────────────────────────────────────────────────────────

unsigned long lastPublish = 0;
const unsigned long PUBLISH_INTERVAL = 2000;  // 2 seconds
bool mqttConnected = false;

// ─── WiFi Functions ───────────────────────────────────────────────────────────

void setupWiFi() {
  Serial.print("[WiFi] Connecting to ");
  Serial.println(WIFI_SSID);

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 40) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println();
    Serial.print("[WiFi] Connected! IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println();
    Serial.println("[WiFi] Failed to connect. Will retry...");
  }
}

// ─── MQTT Functions ───────────────────────────────────────────────────────────

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  // Handle commands from server (e.g. request immediate reading)
  String message;
  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  Serial.print("[MQTT] Command received on ");
  Serial.print(topic);
  Serial.print(": ");
  Serial.println(message);
}

void connectMQTT() {
  Serial.print("[MQTT] Connecting to ");
  Serial.print(MQTT_BROKER);
  Serial.print(":");
  Serial.println(MQTT_PORT);

  // Configure Last Will and Testament (LWT)
  // If ESP32 goes offline, broker publishes "offline" to fire/status
  if (strlen(MQTT_USER) > 0) {
    mqtt.connect(MQTT_CLIENT_ID, MQTT_USER, MQTT_PASS,
                 TOPIC_STATUS, 1, true, "offline");
  } else {
    mqtt.connect(MQTT_CLIENT_ID, NULL, NULL,
                 TOPIC_STATUS, 1, true, "offline");
  }

  if (mqtt.connected()) {
    Serial.println("[MQTT] Connected!");
    mqttConnected = true;

    // Publish online status (retained)
    mqtt.publish(TOPIC_STATUS, "online", true);

    // Subscribe to command topic
    mqtt.subscribe(TOPIC_COMMANDS);
    Serial.print("[MQTT] Subscribed to ");
    Serial.println(TOPIC_COMMANDS);
  } else {
    Serial.print("[MQTT] Failed, rc=");
    Serial.println(mqtt.state());
    mqttConnected = false;
  }
}

// ─── Setup ────────────────────────────────────────────────────────────────────

void setup() {
  Serial.begin(115200);

  // Initialize DHT sensors
  dht1.begin();
  dht2.begin();
  dht3.begin();

  // Set flame sensor pins as input
  pinMode(FLAME1_PIN, INPUT);
  pinMode(FLAME2_PIN, INPUT);
  pinMode(FLAME3_PIN, INPUT);
  pinMode(FLAME4_PIN, INPUT);
  pinMode(FLAME5_PIN, INPUT);
  pinMode(FLAME6_PIN, INPUT);

  // Set ADC resolution (ESP32 default is 12-bit, 0-4095)
  analogReadResolution(12);

  // Allow sensors to warm up
  delay(2000);

  // Connect to WiFi
  setupWiFi();

  // Configure MQTT
  mqtt.setServer(MQTT_BROKER, MQTT_PORT);
  mqtt.setCallback(mqttCallback);
  mqtt.setKeepAlive(10);  // 10 second keepalive

  // Connect to MQTT broker
  if (WiFi.status() == WL_CONNECTED) {
    connectMQTT();
  }

  Serial.println("{\"status\":\"ready\",\"device\":\"esp32-fire-sensor\",\"transport\":\"mqtt\"}");
}

// ─── Main Loop ────────────────────────────────────────────────────────────────

void loop() {
  unsigned long now = millis();

  // Maintain MQTT connection
  if (WiFi.status() == WL_CONNECTED) {
    if (!mqtt.connected()) {
      mqttConnected = false;
      connectMQTT();  // Attempt reconnect
    }
    mqtt.loop();  // Must be called regularly to process incoming messages
  } else {
    // WiFi lost – attempt reconnect
    mqttConnected = false;
    setupWiFi();
  }

  // Publish sensor data at the configured interval
  if (now - lastPublish >= PUBLISH_INTERVAL) {
    lastPublish = now;
    publishSensorData();
  }
}

// ─── Sensor Reading & Publishing ──────────────────────────────────────────────

void publishSensorData() {
  // Read 3 Temperature Sensors
  float temp1 = dht1.readTemperature();  // Celsius
  float temp2 = dht2.readTemperature();
  float temp3 = dht3.readTemperature();

  // Check for failed readings
  if (isnan(temp1)) temp1 = -999;
  if (isnan(temp2)) temp2 = -999;
  if (isnan(temp3)) temp3 = -999;

  // Read 6 Flame Sensors (digital: LOW = flame detected)
  int flame1 = digitalRead(FLAME1_PIN) == LOW ? 1 : 0;
  int flame2 = digitalRead(FLAME2_PIN) == LOW ? 1 : 0;
  int flame3 = digitalRead(FLAME3_PIN) == LOW ? 1 : 0;
  int flame4 = digitalRead(FLAME4_PIN) == LOW ? 1 : 0;
  int flame5 = digitalRead(FLAME5_PIN) == LOW ? 1 : 0;
  int flame6 = digitalRead(FLAME6_PIN) == LOW ? 1 : 0;

  // Read 6 Smoke Detectors (analog: 0-4095 -> convert to percentage 0-100%)
  int smoke1Raw = analogRead(SMOKE1_PIN);
  int smoke2Raw = analogRead(SMOKE2_PIN);
  int smoke3Raw = analogRead(SMOKE3_PIN);
  int smoke4Raw = analogRead(SMOKE4_PIN);
  int smoke5Raw = analogRead(SMOKE5_PIN);
  int smoke6Raw = analogRead(SMOKE6_PIN);

  float smoke1 = map(smoke1Raw, 0, 4095, 0, 100);
  float smoke2 = map(smoke2Raw, 0, 4095, 0, 100);
  float smoke3 = map(smoke3Raw, 0, 4095, 0, 100);
  float smoke4 = map(smoke4Raw, 0, 4095, 0, 100);
  float smoke5 = map(smoke5Raw, 0, 4095, 0, 100);
  float smoke6 = map(smoke6Raw, 0, 4095, 0, 100);

  // Build JSON document
  JsonDocument doc;
  doc["temp1"]  = round2(temp1);
  doc["temp2"]  = round2(temp2);
  doc["temp3"]  = round2(temp3);
  doc["flame1"] = flame1;
  doc["flame2"] = flame2;
  doc["flame3"] = flame3;
  doc["flame4"] = flame4;
  doc["flame5"] = flame5;
  doc["flame6"] = flame6;
  doc["smoke1"] = round2(smoke1);
  doc["smoke2"] = round2(smoke2);
  doc["smoke3"] = round2(smoke3);
  doc["smoke4"] = round2(smoke4);
  doc["smoke5"] = round2(smoke5);
  doc["smoke6"] = round2(smoke6);

  // Serialize JSON
  char jsonBuffer[256];
  serializeJson(doc, jsonBuffer);

  // Publish via MQTT (if connected)
  if (mqttConnected && mqtt.connected()) {
    bool success = mqtt.publish(TOPIC_SENSORS, jsonBuffer);
    if (success) {
      Serial.println("[MQTT] Published sensor data");
    } else {
      Serial.println("[MQTT] Publish failed!");
    }
  } else {
    // Fallback: send over serial if MQTT not available
    Serial.println(jsonBuffer);
  }
}

// ─── Helper Functions ─────────────────────────────────────────────────────────

// Round to 2 decimal places
float round2(float value) {
  if (isnan(value) || value == -999) return -1;
  return ((int)(value * 100 + 0.5)) / 100.0;
}
