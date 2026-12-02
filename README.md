# 🚽 Klir — Smart Flush Enterprise IoT & Custodial Dispatch Platform

> **Autonomous Restroom Intelligence, Real-Time Sensor Telemetry & Closed-Loop Workforce Dispatch**  
> *St. Dominic College of Asia (SDCA) Annex Campus Edition • 22 Facilities • 96 Stalls • 4 Floors*

[![Version](https://img.shields.io/badge/Version-v1.61.0-crimson.svg)](#-local-installation--development-setup)
[![Next.js](https://img.shields.io/badge/Next.js-16.4%20(Turbopack)-black.svg?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.3-blue.svg?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6.svg?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC.svg?logo=tailwind-css)](https://tailwindcss.com/)
[![DaisyUI](https://img.shields.io/badge/DaisyUI-4.12-5A0EF8.svg?logo=daisyui)](https://daisyui.com/)
[![Firebase](https://img.shields.io/badge/Firebase%20Admin-v13.10-orange.svg?logo=firebase)](https://firebase.google.com/)
[![MQTT](https://img.shields.io/badge/MQTT-HiveMQ%20Cloud%20TLS-red.svg?logo=mqtt)](https://www.hivemq.com/)
[![Jest Tests](https://img.shields.io/badge/Jest%20Tests-581%2F581%20Passing%20(59%20Suites)-brightgreen.svg?logo=jest)](https://jestjs.io/)
[![WCAG](https://img.shields.io/badge/WCAG-2.2%20Level%20AA-green.svg)](https://www.w3.org/WAI/standards-guidelines/wcag/)

---

## 📖 Welcome to Klir

**Klir** is an end-to-end institutional hygiene and facility intelligence platform designed for high-traffic environments. Currently operational across the **St. Dominic College of Asia (SDCA) Annex Building**, Klir bridges physical microcontroller hardware (ESP32) with a modern cloud-native web dashboard and real-time mobile custodial dispatch.

Whether you are a **campus administrator**, a **facility supervisor**, a **custodial technician**, a **hardware engineer**, or a **software developer**, this document provides a comprehensive, structured walkthrough of all system features, application pages, architectural layers, and operational workflows.

---

## 📌 Table of Contents

1. [Platform Overview & Executive Summary](#-platform-overview--executive-summary)
2. [Documentation & User Manuals](#-documentation--user-manuals)
3. [Master Campus Facility Directory (22 Restrooms & 96 Stalls)](#-master-campus-facility-directory-22-restrooms--96-stalls)
4. [End-to-End System Architecture](#-end-to-end-system-architecture)
5. [Hardware & Microcontroller Specification (ESP32)](#-hardware--microcontroller-specification-esp32)
   - [GPIO Pinout Mapping Table](#gpio-pinout-mapping-table)
   - [Electrical Schematics & Power Isolation](#electrical-schematics--power-isolation)
   - [7-State Finite State Machine (FSM)](#7-state-finite-state-machine-fsm)
6. [MQTT Protocol & Telemetry Schema](#-mqtt-protocol--telemetry-schema)
   - [Sensor Telemetry Topics](#sensor-telemetry-topics)
   - [Operational Event Topics](#operational-event-topics)
   - [Remote Actuation Command Topics](#remote-actuation-command-topics)
7. [Complete Web Application Pages Guide](#-complete-web-application-pages-guide)
   - [1. Public Institutional Landing (`/`)](#1-public-institutional-landing-)
   - [2. Public QR Stall Incident Reporting (`/report/[deviceId]`)](#2-public-qr-stall-incident-reporting-reportdeviceid)
   - [3. Staff & Administrative Portal (`/portal-admin/*`)](#3-staff--administrative-portal-portal-admin)
   - [4. Operations Command Center (`/dashboard`)](#4-operations-command-center-dashboard)
   - [5. Telemetry & Facility Intelligence Analytics (`/analytics`)](#5-telemetry--facility-intelligence-analytics-analytics)
   - [6. Incident Alarms & Alert Triage (`/alerts`)](#6-incident-alarms--alert-triage-alerts)
   - [7. Custodial Work Orders & Task Management (`/tasks`)](#7-custodial-work-orders--task-management-tasks)
   - [8. System Configuration & Automation Rules (`/configuration`)](#8-system-configuration--automation-rules-configuration)
   - [9. Community Issue Moderation (`/issue-reports`)](#9-community-issue-moderation-issue-reports)
   - [10. Multi-Format Compliance & Export Engine (`/reports`)](#10-multi-format-compliance--export-engine-reports)
   - [11. User Profile & Preferences (`/profile`)](#11-user-profile--preferences-profile)
   - [12. Institutional Staff Management & Provisioning (`/staff`)](#12-institutional-staff-management--provisioning-staff)
8. [Core Platform Features Deep Dive](#-core-platform-features-deep-dive)
   - [1. Autonomous Touchless Sanitation](#1-autonomous-touchless-sanitation)
   - [2. Continuous Telemetry Ingestion, Watchdog & MQTT Hardening](#2-continuous-telemetry-ingestion-watchdog--mqtt-hardening)
   - [3. Closed-Loop Supervisor QA Audit Workflow & Direct Accountability Lock](#3-closed-loop-supervisor-qa-audit-workflow--direct-accountability-lock)
   - [4. Automated Dispatch, Leak Anomaly & Unassigned Task Sweeper](#4-automated-dispatch-leak-anomaly--unassigned-task-sweeper)
   - [5. Campus Batch QR Generator & Printable Sheets](#5-campus-batch-qr-generator--printable-sheets)
   - [6. Double-Action Actuator Safety Locks (Poka-Yoke)](#6-double-action-actuator-safety-locks-poka-yoke)
   - [7. Institutional Staff Provisioning & Lifecycle Security](#7-institutional-staff-provisioning--lifecycle-security)
   - [8. 60s Presence Heartbeat & 2-Minute TTL Watchdog Engine](#8-60s-presence-heartbeat--2-minute-ttl-watchdog-engine)
   - [9. Statistical Predictive Maintenance & RUL Forecasting](#9-statistical-predictive-maintenance--rul-forecasting)
   - [10. Log-Backed UV Sanitization Analytics & ISO/IEC 17025 PDF Lab Reports](#10-log-backed-uv-sanitization-analytics--isoiec-17025-pdf-lab-reports)
   - [11. PHT Minute-Level System Reliability & Active-Hardware SLA Tracking](#11-pht-minute-level-system-reliability--active-hardware-sla-tracking)
   - [12. Firestore Quota Circuit Breaker & Multi-Tier Runtime Caching](#12-firestore-quota-circuit-breaker--multi-tier-runtime-caching)
9. [Role-Based Access Control (RBAC) & Security Architecture](#-role-based-access-control-rbac--security-architecture)
10. [Comprehensive REST API Reference (66 Endpoints)](#-comprehensive-rest-api-reference-66-endpoints)
11. [Design System & Accessibility (WCAG 2.2 AA)](#-design-system--accessibility-wcag-22-aa)
12. [Local Installation & Development Setup](#-local-installation--development-setup)
13. [Production Deployment Architecture (Vercel + Railway)](#-production-deployment-architecture-vercel--railway)
14. [Testing, Diagnostics & Code Quality](#-testing-diagnostics--code-quality)
15. [Hardware & Windows Troubleshooting Guide](#-hardware--windows-troubleshooting-guide)
16. [Repository Directory & File Map](#-repository-directory--file-map)
17. [License & Attribution](#-license--attribution)

---

## 🏢 Platform Overview & Executive Summary

Traditional institutional sanitation relies on static janitorial cleaning logs taped to the back of restroom doors. This leads to unpredictable hygiene conditions, unaddressed plumbing leaks that waste thousands of liters of water, and poor staff accountability.

**Klir solves these challenges through three core pillars:**

```mermaid
flowchart LR
    A["📡 1. Edge IoT Sanitation\nTouchless Ultrasonic Triggering\nAutomated Solenoid Flush\nPost-Use 254nm UV-C Disinfection\nYF-S201 Water Flow Metering"] --> B["⚙️ 2. Cloud Intelligence\nContinuous MQTT Ingestion\nAnomaly & Leak Alarms\nAutomated Threshold Work Orders\nCross-Device FCM Push Alerts"]
    B --> C["📱 3. Closed-Loop Operations\nReal-Time Web Command Hub\nTechnician Photo Proof Submission\nSupervisor QA Audit Triage\nPublic Stall QR Feedback Loop"]
```

### Key Business & Environmental Benefits:
* **Zero Contact Cross-Contamination**: Restroom occupants never touch a flush handle or lid, dramatically curbing pathogen transmission on campus.
* **Significant Water Conservation**: Hall-effect flow sensors meter exact consumption per cycle, instantly flagging continuous leaks ($>0.5\text{ L/min}$ for $>45\text{s}$) to avoid plumbing waste.
* **Guaranteed Custodial Accountability**: Work orders require digital checklists, timestamps, and camera photo proof before entering the supervisor's QA inspection queue.
* **Student & Faculty Empowerment**: Anyone on campus can scan a stall's QR code on their smartphone to submit a verified issue report with live photo evidence in seconds without creating an account.

---

## 📚 Documentation & User Manuals

Complete operational manuals (in both Markdown and print-ready PDF formats) and deployment checklists are maintained in [`docs/`](docs/):

| Document | Audience & Scope | Formats |
| :--- | :--- | :--- |
| **Smart-Flush Web Application User Manual** | Facility Administrators (`admin`, `Klir Admin Web v1.61.0`) — portal workflows, analytics, UV lab reports, staff provisioning, and moderation | [Markdown](docs/web-app-user-manual.md) · [PDF](docs/web-app-user-manual.pdf) |
| **Klir Mobile Application User Manual** (`SF-MAN-MOB-002`) | Maintenance Technicians & Field Supervisors (`Klir Mobile v1.24.4`, `com.james.klir`) — SOPs, checklists, photo proof, and QA triage | [Markdown](docs/mobile-app-user-manual.md) · [PDF](docs/mobile-app-user-manual.pdf) |
| **System Architecture, End-to-End Flow & Implementation Overview** | Executives, Facility Managers & Non-Technical Reviewers — plain-language walkthrough of pilot hardware (`toilet-01`), cloud relay, and campus QR rollout | [Markdown](docs/system-flow-overview.md) · [PDF](docs/system-flow-overview.pdf) |
| **Sensor Automation Deployment Checklist** | DevOps & Hardware Engineers — Firebase rules/indexes, Vercel/Railway environment alignment, and automation verification | [Markdown](docs/automation-deployment-checklist.md) |
| **Public Issue Reporting Deployment Guide** | Security & Infrastructure Engineers — trusted proxy IP header (`x-vercel-forwarded-for`), 6 MiB payload caps, and cron secret hardening | [Markdown](docs/public-issue-reporting-deployment.md) |

---

## 🗺️ Master Campus Facility Directory (22 Restrooms & 96 Stalls)

The SDCA Annex Building campus directory accounts for **22 physical restroom rooms** housing **96 individual stalls/fixtures**, plus the hardware testing bench. Every stall possesses a unique identifier, hardware mapping, floor designation, and dedicated reporting endpoint.

| Floor | Restroom Name | Device / Room ID | Stall Count | Stall ID Range | Room Code | Default Lead Custodian |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| **1F** | **1F Canteen Male Restroom** | `SDCA-FL1-CANTEEN-M` | 7 | `S1` – `S7` | `SDCA-101-CM` | James Alvarez (`james@gmail.com`) |
| **1F** | **1F Canteen Female Restroom** | `SDCA-FL1-CANTEEN-F` | 3 | `S1` – `S3` | `SDCA-102-CF` | James Alvarez (`james@gmail.com`) |
| **1F** | **1F Faculty Male Restroom** | `SDCA-FL1-FACULTY-M` | 6 | `S1` – `S6` | `SDCA-103-FM` | James Alvarez (`james@gmail.com`) |
| **1F** | **1F Faculty Female Restroom** | `SDCA-FL1-FACULTY-F` | 2 | `S1` – `S2` | `SDCA-104-FF` | James Alvarez (`james@gmail.com`) |
| **2F** | **2F Male (Left Wing)** | `SDCA-FL2-M1` | 7 | `S1` – `S7` | `SDCA-201-M1` | Justine Lopez (`justine@gmail.com`) |
| **2F** | **2F Male (Right Wing)** | `SDCA-FL2-M2` | 7 | `S1` – `S7` | `SDCA-202-M2` | Justine Lopez (`justine@gmail.com`) |
| **2F** | **2F Female (Left Wing)** | `SDCA-FL2-F1` | 5 | `S1` – `S5` | `SDCA-203-F1` | Justine Lopez (`justine@gmail.com`) |
| **2F** | **2F Female (Right Wing)** | `SDCA-FL2-F2` | 5 | `S1` – `S5` | `SDCA-204-F2` | Justine Lopez (`justine@gmail.com`) |
| **2F** | **2F PWD (Left Wing)** | `SDCA-FL2-PWD1` | 1 | `PWD1` | `SDCA-205-PWD1` | Justine Lopez (`justine@gmail.com`) |
| **2F** | **2F PWD (Right Wing)** | `SDCA-FL2-PWD2` | 1 | `PWD2` | `SDCA-206-PWD2` | Justine Lopez (`justine@gmail.com`) |
| **3F** | **3F Male (Left Wing)** | `SDCA-FL3-M1` | 7 | `S1` – `S7` | `SDCA-301-M1` | Maria Lindog (`maria@gmail.com`) |
| **3F** | **3F Male (Right Wing)** | `SDCA-FL3-M2` | 7 | `S1` – `S7` | `SDCA-302-M2` | Maria Lindog (`maria@gmail.com`) |
| **3F** | **3F Female (Left Wing)** | `SDCA-FL3-F1` | 5 | `S1` – `S5` | `SDCA-303-F1` | Maria Lindog (`maria@gmail.com`) |
| **3F** | **3F Female (Right Wing)** | `SDCA-FL3-F2` | 5 | `S1` – `S5` | `SDCA-304-F2` | Maria Lindog (`maria@gmail.com`) |
| **3F** | **3F PWD (Left Wing)** | `SDCA-FL3-PWD1` | 1 | `PWD1` | `SDCA-305-PWD1` | Maria Lindog (`maria@gmail.com`) |
| **3F** | **3F PWD (Right Wing)** | `SDCA-FL3-PWD2` | 1 | `PWD2` | `SDCA-306-PWD2` | Maria Lindog (`maria@gmail.com`) |
| **4F** | **4F Male (Left Wing)** | `SDCA-FL4-M1` | 7 | `S1` – `S7` | `SDCA-401-M1` | Facilities Supervisor Team |
| **4F** | **4F Male (Right Wing)** | `SDCA-FL4-M2` | 7 | `S1` – `S7` | `SDCA-402-M2` | Facilities Supervisor Team |
| **4F** | **4F Female (Left Wing)** | `SDCA-FL4-F1` | 5 | `S1` – `S5` | `SDCA-403-F1` | Facilities Supervisor Team |
| **4F** | **4F Female (Right Wing)** | `SDCA-FL4-F2` | 5 | `S1` – `S5` | `SDCA-404-F2` | Facilities Supervisor Team |
| **4F** | **4F PWD (Left Wing)** | `SDCA-FL4-PWD1` | 1 | `PWD1` | `SDCA-405-PWD1` | Facilities Supervisor Team |
| **4F** | **4F PWD (Right Wing)** | `SDCA-FL4-PWD2` | 1 | `PWD2` | `SDCA-406-PWD2` | Facilities Supervisor Team |
| **LAB** | **SDCA Hardware Test Bench** | `toilet-01` | 1 | `BENCH-01` | `LAB-BENCH-01` | Lead Hardware Diagnostic Unit |

---

## 🛠️ End-to-End System Architecture

Klir avoids serverless timeout traps by deploying a decoupled three-tier architecture reinforced with multi-tier runtime caching and a Firestore quota circuit breaker:

```mermaid
flowchart TB
    subgraph CampusEdge["🏫 Campus Restrooms Edge (Hardware)"]
        ESP32["🚽 ESP32 Microcontroller Node\n• Ultrasonic Sensor (HC-SR04)\n• Hall Flow Meter (YF-S201)\n• Motorized Lid Servo (MG995)\n• 12V Solenoid Flush Valve\n• 254nm UV-C Lamp Relay\n• WiFi TLS MQTT Client"]
        QRStickers["🏷️ Stall QR Code Stickers\n(Printable sheets for 96 stalls)"]
    end

    subgraph Broker["☁️ Cloud MQTT Broker"]
        HiveMQ["🌐 HiveMQ Cloud\n• Port 8883 (MQTTS / TLS)\n• QoS 1 Ingestion\n• Pub/Sub Event Topics"]
    end

    subgraph IngestionBridge["⚙️ 24/7 Ingestion Worker (Railway)"]
        Worker["⚡ mqtt-listener Service\n• Persistent Node.js Worker (Retained-Packet Guard)\n• Heartbeat Watchdog & Sensor Batch Writer\n• Rule Threshold Evaluator & Recovery Loop\n• PHT Minute-Level Uptime SLA Tracker\n• Unassigned Task Sweeper & Quota Backoff\n• FCM Notification Dispatcher"]
    end

    subgraph FirebaseCloud["🔥 Google Firebase Cloud Services"]
        Firestore[("🗄️ Cloud Firestore\n• devices & maintenanceCounters/current\n• sensorReadings, flushEvents, lidEvents\n• uvCycles & uvCyclesDaily (PHT Rollups)\n• deviceUptimeDaily (PHT Minute SLA)\n• tasks, alerts, automationRules\n• issueReports, maintenanceNotes\n• users, auditLogs, reports")]
        Auth["🔐 Firebase Auth\n• Custom Claims RBAC\n• JWT Token Issuance"]
        Storage["📦 Firebase Storage\n• Issue Photo Evidence\n• Task Completion Proof"]
        FCM["📲 Firebase Cloud Messaging\n• Custodial Push Notifications"]
    end

    subgraph Frontends["💻 Client Application Interfaces"]
        WebApp["🖥️ Next.js 16 Web Dashboard\n(Operations, Analytics, Quota Cache, Server PDF 1.4)"]
        MobileApp["📱 Custodial Mobile App\n(Task Checklist, Photo Proof Upload, QA Hub)"]
        PublicScan["🤳 Public Mobile Web Browser\n(/report/[deviceId] - Zero Login Reporting)"]
    end

    ESP32 -->|MQTTS Telemetry & Events| HiveMQ
    HiveMQ -->|Subscribe toilet/#| Worker
    Worker -->|Batch Ingest & PHT Rollups| Firestore
    Worker -->|Trigger & Sweep Work Orders| Firestore
    Worker -->|Send Push Notification| FCM
    FCM -->|Push Alert| MobileApp
    WebApp -->|Cached API & Live Telemetry| Firestore
    WebApp -->|Publish Actuator Commands| HiveMQ
    HiveMQ -->|Deliver Actuation| ESP32
    QRStickers -.->|Scanned by Smartphone| PublicScan
    PublicScan -->|Submit Report via API| WebApp
    WebApp -->|Server-Validated Evidence Upload| Storage
    WebApp -->|Review Reports & Tasks| Firestore
    MobileApp -->|Acknowledge / Submit Proof| Firestore
```

### Key Architectural Resilience Services
* **Minute-Level PHT Uptime Tracker (`mqtt-listener/src/uptime-tracker.ts`)**: Aggregates 1-minute PHT (`UTC+8`) SLA ticks into `deviceUptimeDaily` exclusively for active hardware units (`lastSeen !== null`), ignoring broker-retained MQTT packets in `mqtt-client.ts` and mirroring state locally for quota resilience.
* **Unassigned Task Sweeper (`mqtt-listener/src/unassigned-task-sweeper.ts`)**: Periodically retries unassigned automated work orders via Firestore transactions (default 120s sweep interval, 60s per-task retry window, 120s quota backoff) so tasks dispatch cleanly as soon as an active technician becomes available.
* **Quota Circuit Breaker & Multi-Tier Caching (`lib/local-runtime-cache.ts`, `lib/auth-helpers.ts`, `lib/api-client.ts`)**: Protects web routes, authentication checks, and analytics endpoints during Firestore quota exhaustion via a 60-second global circuit breaker, 250-entry TTL/stale response cache (`degraded: true`), 5-minute user profile cache, and 8-second client GET coalescing.

---

## 🔌 Hardware & Microcontroller Specification (ESP32)

### GPIO Pinout Mapping Table

| GPIO Pin | Function / Peripheral | Direction / Logic | Electrical Description |
| :--- | :--- | :---: | :--- |
| **`GPIO 12`** | **Ultrasonic `TRIG`** | $3.3\text{V}$ Output | Sends $10\mu\text{s}$ ultrasonic trigger pulse for presence detection |
| **`GPIO 13`** | **Ultrasonic `ECHO`** | $3.3\text{V}$ Input | Receives pulse duration ($1\text{k}\Omega / 2\text{k}\Omega$ voltage divider protected) |
| **`GPIO 14`** | **Solenoid Flush Pump** | $3.3\text{V}$ Output (Active LOW) | Triggers optocoupled relay driving the 12V high-flow solenoid valve |
| **`GPIO 27`** | **UV-C Disinfection Lamp** | $3.3\text{V}$ Output (Active LOW) | Triggers optocoupled relay driving the 254nm germicidal lamp |
| **`GPIO 25`** | **Motorized Lid Servo** | $3.3\text{V}$ PWM (50Hz) | Position servo control ($0^\circ$ Open, $180^\circ$ Closed) |
| **`GPIO 32`** | **Water Flow Meter** | $3.3\text{V}$ Input (`PULLUP`) | Hardware interrupt pin counting pulses from YF-S201 Hall sensor |
| **`GPIO 2`**  | **Status Indicator LED** | $3.3\text{V}$ Output | Diagnostic LED (Fast blink = WiFi drop, Slow blink = MQTT drop, Solid = Operational) |

### Electrical Schematics & Power Isolation

> [!CAUTION]
> **Power Rail Isolation Rule**: Never power high-current inductive loads (servos, solenoid valves, pumps) directly from the ESP32's onboard $3.3\text{V}$ or $5\text{V}$ pins.
> * **Dedicated Servo Power**: Power the servo from an external regulated **$5\text{V} \ge 2\text{A}$ power supply**. Tie external GND and ESP32 GND together.
> * **Decoupling Capacitors**: Solder a **$470\mu\text{F} - 1000\mu\text{F}$ 16V electrolytic capacitor** across the $5\text{V}$ and $\text{GND}$ rails close to the servo to absorb current surges during movement.
> * **Echo Voltage Divider**: When using standard $5\text{V}$ HC-SR04 sensors, step down the `ECHO` line with a **$1\text{k}\Omega$ (series)** and **$2\text{k}\Omega$ (to GND)** resistor divider to safeguard `GPIO 13` from $5\text{V}$ damage.

### 7-State Finite State Machine (FSM)

The ESP32 firmware operates on a deterministic non-blocking finite state machine:

```mermaid
stateDiagram-v2
    [*] --> STANDBY: Power On / Reboot
    
    STANDBY --> PERSON_DETECTED: Distance < 30cm (Debounced)
    PERSON_DETECTED --> LID_OPEN: Servo moves to 0°
    
    LID_OPEN --> WAITING_FOR_DEPARTURE: Grace period (5s) passes
    
    WAITING_FOR_DEPARTURE --> WAITING_FOR_DEPARTURE: Person still present (Reset departure timer)
    WAITING_FOR_DEPARTURE --> LID_CLOSING: Person absent for > 3000ms
    
    LID_CLOSING --> FLUSHING: Servo moves to 180° + 500ms settle
    
    FLUSHING --> UV_ACTIVE: Flush duration (3s) expires -> Pump OFF
    
    UV_ACTIVE --> STANDBY: UV cycle (5s) expires -> UV OFF -> Clear sensor buffer
```

#### State Machine Timing Constants:
* **`DETECTION_THRESHOLD_CM`** ($30\text{ cm}$): Proximity threshold that confirms presence.
* **`SENSOR_GRACE_MS`** ($5000\text{ ms}$): Post-lid opening sensor blackout window preventing false triggers caused by lid deflection.
* **`PERSON_GONE_CONFIRM_MS`** ($3000\text{ ms}$): Debounce duration confirming occupant has departed before closing the lid.
* **`PUMP_DURATION_MS`** ($3000\text{ ms}$): Solenoid flush valve open duration.
* **`UV_DURATION_MS`** ($5000\text{ ms}$): Automated germicidal disinfection cycle duration.
* **`STANDBY_SETTLE_MS`** ($2000\text{ ms}$): Post-cycle sensor buffer refill duration.

---

## 📡 MQTT Protocol & Telemetry Schema

### Sensor Telemetry Topics

#### 1. Ultrasonic Distance Telemetry
* **Topic**: `toilet/sensors/ultrasonic`
* **QoS**: `1`
* **Payload**:
  ```json
  {
    "distance": 45.2,
    "unit": "cm",
    "timestamp": 1724508400000
  }
  ```

#### 2. Water Flow Consumption Event
* **Topic**: `toilet/sensors/waterflow`
* **QoS**: `1`
* **Payload**:
  ```json
  {
    "volume": 1.45,
    "duration": 3.0,
    "unit": "L"
  }
  ```

### Operational Event Topics

| Topic | Payload Format | Description |
| :--- | :--- | :--- |
| `toilet/events/lid` | `{"status": "open" \| "closed", "timestamp": 1724508400000}` | Dispatched upon servo movement completion |
| `toilet/events/pump` | `{"status": "active" \| "inactive", "timestamp": 1724508400000}` | Dispatched when the solenoid flush valve fires |
| `toilet/events/uv` | `{"duration": 5, "completed": true, "timestamp": 1724508400000}` | Dispatched upon UV-C germicidal cycle completion |

### Remote Actuation Command Topics

Commands dispatched from the Web Dashboard to the hardware via HiveMQ:

| Command Topic | Payload Format | Description |
| :--- | :--- | :--- |
| `toilet/commands/pump` | `"ON"` or `"OFF"` | Actuates the 12V Solenoid Flush Valve |
| `toilet/commands/uv` | `"ON"` or `"OFF"` | Starts / aborts the 254nm UV-C Disinfection Lamp |
| `toilet/commands/lid` | `"OPEN"` or `"CLOSE"` | Moves the Servo to open ($0^\circ$) or closed ($180^\circ$) position |
| `toilet/commands/config` | `{"pumpDuration": 3, "uvDuration": 5, "threshold": 30}` | Over-the-air calibration update |
| `toilet/commands/reset` | `"REBOOT"` | Executes an onboard watchdog software reset |

---

## 🖥️ Complete Web Application Pages Guide

The Klir web application is built with the **Next.js 16 App Router**. Below is an exhaustive breakdown of every route and view:

```mermaid
flowchart TD
    Root["/ (Landing Page)"] --> PublicReport["/report/[deviceId]\n(Public QR Stall Reporting)"]
    Root --> Portal["/portal-admin/*\n(Staff Authentication)"]
    Portal --> Dashboard["/dashboard\n(Operations Command Center)"]
    Dashboard --> Analytics["/analytics\n(Facility Intelligence)"]
    Dashboard --> Alerts["/alerts\n(Incident Alarms)"]
    Dashboard --> Tasks["/tasks\n(Work Order Hub)"]
    Dashboard --> Staff["/staff\n(Staff Management & Provisioning)"]
    Dashboard --> Config["/configuration\n(Automation & Batch QR)"]
    Dashboard --> IssueReports["/issue-reports\n(Admin Moderation)"]
    Dashboard --> Reports["/reports\n(Compliance Exports)"]
    Dashboard --> Profile["/profile\n(User Settings)"]
```

---

### 1. Public Institutional Landing (`/`)
* **URL Route**: `/`
* **Target Audience**: Campus visitors, students, general public, and unauthenticated staff.
* **Purpose**: Serves as the public face of the Klir platform at SDCA. Informs visitors about the touchless sanitation system and directs anyone needing to report an issue to the QR code sticker located on the stall.
* **Key Features**:
  * Clean, responsive presentation of SDCA Digital Campus hygiene standards.
  * Automatic redirection to `/dashboard` if an active session or presentation cookie is detected.
  * Guidance on locating stall QR codes for frictionless mobile reporting.

---

### 2. Public QR Stall Incident Reporting (`/report/[deviceId]`)
* **URL Route**: `/report/[deviceId]` (e.g. `/report/SDCA-FL1-CANTEEN-M-S1`)
* **Target Audience**: Students, faculty, and campus visitors who scan a physical stall QR code sticker.
* **Purpose**: Provides a zero-login, frictionless reporting interface to report restroom issues directly from any smartphone browser.
* **Key Features**:
  * **Categorized Issue Selector**: Fast 1-tap selection tailored to stall vs. common-area variants:
    * `lid_malfunction` (Lid Malfunction)
    * `no_water` (No Water / Supply Dry)
    * `continuous_leak` (Continuous Plumbing Leak)
    * `uv_light_failure` (UV-C Light Failure — surfaced specifically for the hardware-equipped `toilet-01` prototype unit)
    * `blockage_or_dirty` (Blockage or Unsanitary)
    * `physical_damage` (Physical Fixture Damage)
    * `other` (Other Facility Concern)
  * **Live In-Browser Camera Capture**: Users can snap a real-time photo (up to 5 MiB within a 6 MiB pre-parse request ceiling) directly with their camera to prevent arbitrary gallery spoofing.
  * **Anti-Spam Deduplication Lock**: When a report is pending for a stall, subsequent scans inform the user: *"Maintenance is already scheduled for this stall"* with real-time status updates.
  * **Trusted Proxy IP & HMAC Fingerprinting**: Extracts client IP exclusively from a single configured proxy-owned header (`PUBLIC_REPORT_TRUSTED_IP_HEADER`, defaulting to `x-vercel-forwarded-for`) and hashes it via HMAC (`PUBLIC_REPORT_FINGERPRINT_SECRET`) to thwart abuse without storing raw IPs.
  * **Non-Production Presentation Demo Mode (`?demo=1`)**: When `NODE_ENV !== 'production'`, appending `?demo=1` (`app/report/[deviceId]/page.tsx` and `PublicIssueReportForm.tsx`) renders a synthetic `PublicReportingDevice` (`id`, `name`, `location`, `building`, `floor`) and returns a local mock receipt (`KLIR-4F-0842`) without writing to Firestore or Cloud Storage.

---

### 3. Staff & Administrative Portal (`/portal-admin/*`)
* **URL Routes**:
  * `/portal-admin/login`: Secure administrator login with forced `getIdToken(true)` token refresh on sign-in (picking up newly synced custom claims immediately), brute-force rate limiting, and `@sdca.edu.ph` institutional identity authentication. Normalizes invalid credentials to a generic `"Invalid email or password"` error (preventing user enumeration), distinguishes missing-role verification errors (`Unable to verify administrator role...`) from non-admin rejection (`Access denied...`), and directs field staff (`supervisor`, `maintenance`, `technician`) to the Klir Mobile App.
  * `/portal-admin/register`: **Decommissioned Public Self-Registration** — In strict adherence to institutional security governance, public self-registration is disabled. This route renders an accessible Institutional Security Notice informing visitors that employee accounts are provisioned exclusively by Campus Administration, with a direct CTA returning to the login gate.
  * `/portal-admin/forgot-password`: Self-service password reset email request.
  * `/portal-admin/reset-password`: Secure password confirmation with token validation, rate limiting (10 attempts / 15 min), and HIBP breach screening for passwords $\ge 12$ characters.
* **Target Audience**: Campus Administrators (`role: admin` exclusively). Field supervisors and technicians execute daily operations exclusively on Klir Mobile.
* **Security Controls**:
  * Passwords checked against **Have I Been Pwned (HIBP)** database ($>600\text{M}$ breached passwords blocked).
  * Rate-limited endpoints (10 attempts per 15 minutes).
  * Persistent sessions via Firebase Auth with authoritative role inspection (`/api/auth/me`) and `{ role }` custom claim synchronization across `/api/staff` and CLI provisioning scripts (`scripts/set-admin.mjs`, `scripts/create-maintenance-accounts.mjs`).
  * Authoritative `DashboardLayout` (`app/(dashboard)/layout.tsx`) defense-readiness guards: terminates and revokes non-admin sessions (`error=admin-only`), guards sign-out callbacks safely (`() => void handleLogout()` with string type validation), counts `pending`, `unassigned`, `assigned`, and `reassignment_needed` tasks in the sidebar badge, and polls pending issue reports every 60s (paused automatically when the tab is hidden).
  * Endpoint `/api/auth/register` locked down with `verifyAuthToken` and `requireAdmin` checks with atomic compensation rollback.

---

### 4. Operations Command Center (`/dashboard`)
* **URL Route**: `/dashboard`
* **Target Audience**: Campus Administrators (`admin` role only).
* **Purpose**: Real-time operations cockpit displaying priority alert callouts, live hardware telemetry, chronological activity feeds, and manual actuator overrides.
* **Key Components**:
  * **Priority Alert Callout**: Dynamic top-of-page banner triggered whenever unresolved `critical` or `high` alerts exist (`hooks/useAlerts.ts`), surfacing the top incident and linking directly to `/alerts` for triage.
  * **Live Hardware Telemetry Cards (`StatCards.tsx`)**: Real-time hardware indicators backed by `lib/sensor-freshness.ts` (`isFreshSensorReadingTimestamp`) and `lib/device-constants.ts` (`SENSOR_EVENT_FRESHNESS_MS = 15_000`, `ACTIVE_WATERFLOW_THRESHOLD = 0.05`, `DEVICE_HEARTBEAT_TIMEOUT_MS = 90_000`) so transient flow/UV events auto-expire after 15 seconds and polling pauses automatically when the browser tab is hidden (`hooks/useSensorData.ts`, `hooks/useSystemState.ts`):
    * **System Mode**: Live operational state (`Standby`, `Lid Open`, `Flushing`, `UV Sanitizing`, or `Offline`).
    * **Ultrasonic Distance**: Real-time HC-SR04 proximity reading (`cm`).
    * **Water Flow Rate**: Active YF-S201 flow sensor telemetry (`L/min`).
    * **Device Connectivity**: Live ESP32 link health and heartbeat freshness status.
  * **Live Activity Feed (`ActivityFeed.tsx`)**: Chronological event stream of sensor triggers, actuator events, and maintenance acknowledgments.
  * **Hardware Actuator Remote Control (`ControlPanel.tsx`)**:
    * Manual Flush solenoid valve trigger (`ON` / `OFF`)
    * Manual UV-C germicidal cycle start/abort
    * Motorized Lid Open / Close toggle
    * Hardware Watchdog Controller Reboot
    * **Poka-Yoke Double-Action Safety Modals**: Requires explicit slide-to-confirm and ultrasonic occupancy interlocks.

---

### 5. Telemetry & Facility Intelligence Analytics (`/analytics`)
* **URL Route**: `/analytics`
* **Target Audience**: Facility administrators, sustainability leads, and institutional reviewers.
* **Purpose**: Deep PHT-aligned operational analytics spanning active-hardware SLA reliability, prototype predictive maintenance & RUL forecasting, daily/hourly flush & water telemetry, and log-backed UV sanitization auditing.
* **Interactive PHT (UTC+8) Date Filtering**:
  * Segmented control providing **5 Philippine Standard Time (PHT, UTC+8) presets**: `Today`, `7 Days` (default), `30 Days`, `90 Days`, and `This Year` (YTD from Jan 1 PHT), synced to URL query parameters (`?from=YYYY-MM-DD&to=YYYY-MM-DD`, which also accepts custom ISO date ranges up to 366 days).
* **Page Layout & Visualizations (Top to Bottom)**:
  1. **5-Card Summary KPI Ribbon**:
     * `Total Flushes`
     * `Water Used` (`L`)
     * `UV Cycles Logged` (raw logged count alongside `completed` / `interrupted` breakdown)
     * `Avg Flushes/Day` (full window-day average with active-day secondary readout)
     * `System Reliability` (tracked availability % or active telemetry days + live online snapshot %)
  2. **System Uptime & Availability (`components/analytics/SystemReliabilityCard.tsx`)** — placed directly below the KPI ribbon:
     * Live online badge, 4-metric strip (`Tracked Availability` / `Active Days`, `Total Online Time`, `Recorded Downtime`, `Monitored Coverage`), Recharts `LineChart` (`0–100%`) plotted against a `99.5% SLA Target` reference line, `Reliability Summary` box, and collapsible `Daily Uptime Log` table (`Date (PHT)`, `Status`, `Online`, `Downtime`, `Tracked`, `Availability`).
     * Scoped strictly to active hardware (`lastSeen !== null`, excluding room QR placeholders) in PHT (`UTC+8`). Distinguishes `Tracked SLA` (solid dot), `Activity Logged` (hollow dot — telemetry recorded without minute logs), and `Not Monitored` (line gap, `uptimePercent: null`, excluded from outage rates rather than fabricating `100%` uptime or `0%` outages).
  3. **Equipment Health & Maintenance Forecast (`PredictiveMaintenanceSection`, backed by `lib/predictive-maintenance.ts`)**:
     * **Prototype Hardware Scope**: Scoped to the single prototype hardware unit (`Unit: toilet-01`) using a plain-language **Design Threes** layout (`useAnalytics` requests `includeCampusRisk=false`; optional 22-room campus MTBI risk remains available on the backend API).
     * **3-Metric Summary Triad**: `Overall Equipment Health` (`0–100%` index), `Next Part Due for Service` (shortest RUL days + projected date, or `--` / `Awaiting usage data`), and `Next 7 Days Forecast` (expected flushes + liters).
     * **Equipment Lifespan & Wear (Sensor-Backed RUL Only)**: Tracks strictly the 2 sensor-backed components — **Water Flow Meter** (`YF-S201 Flow Sensor`, rated `500 L`) and **Water Flush Pump** (`Submersible Flush Pump`, rated `1,000 flushes`), intentionally excluding open-loop actuators (UV lamp, lid servo, relay). Status tiers: `Within Limit` (`healthy`), `Monitor` (`watch`, $\ge 45\%$ wear or $\le 45\text{d}$), `Needs Check` (`warning`, $\ge 70\%$ or $\le 21\text{d}$), `Action Needed` (`critical`, $\ge 90\%$ or $\le 7\text{d}$). **Honest Zero-Window RUL Handling**: when window usage is `0`, `dailyBurnRate = 0` and `estimatedDaysRemaining` / `predictedServiceDate` remain `null` (`—`) with zero fabricated fallback burn rates. Includes 1-click **Schedule Maintenance** dispatch.
     * **Pump & Sensor Performance Check (Telemetry Drift)**: Two diagnostic cards — **Water Pump Flow Speed** (`L/s` split-half baseline vs. recent rate; reactive alert threshold `< 0.80 L`/flush) and **User Detection Sensor Reliability** (`%` HC-SR04 valid echo rate vs. `99%` baseline and consecutive failures out of `10`), displaying `Normal`, `Current`, `Change`, sample count, and 1-click **Schedule Checkup** dispatch.
     * **Next 7 Days Usage Forecast**: Dual-axis Recharts `ComposedChart` (Expected Flushes bars + Expected Water dashed line) powered by Ordinary Least Squares (OLS) linear regression ($\hat{y} = m \cdot x + b$), daily trend slope indicator, 3-metric takeaway triad (`Daily Average`, `Projected Peak`, `Est. Water / Flush` compared against a `6.0 L` standard toilet baseline), and a `What This Forecast Means` panel detailing `Trend Formula`, `Trend Accuracy (R²)`, `Typical Margin` (`±RMSE flushes/day`), plain-English narrative, and confidence label.
     * **Proactive Task Auto-Assignment**: Clicking **Schedule Maintenance** or **Schedule Checkup** invokes `POST /api/tasks` with `autoAssign: true` (`triggerType: 'maintenance'` or `'sensor_fault'`), automatically assigning an available technician by lowest workload and then alphabetically (`selectAvailableTechnicianAlphabetically` in `lib/task-assignment.ts`), or queuing unassigned when all technicians are busy.
  4. **Core Telemetry Charts Grid**:
     * `Flush Count per Day` (Recharts `AreaChart`, zero-filled PHT calendar days).
     * `Water Usage per Day` (Recharts `BarChart`, liters/day).
     * `Hourly Activity Distribution` (full-width 24-hour PHT `AreaChart`).
  5. **UV Sanitization Cycle Activity (`components/analytics/UvCycleAnalyticsCard.tsx`, `hooks/useUvCycleAnalytics.ts`, `lib/uv-cycle-analytics.ts`)**:
     * 4-period clickable PHT summary strip (`Today` / `Selected Day`, `This Week`, `This Month`, `This Year`) displaying cycle counts and total durations.
     * `Day` / `Week` / `Month` / `Year` switcher, calendar date navigator (`Prev`, date picker, `Next`, `Today`), Day-mode resolution switcher (`Hourly`, `Minute`, `Exact (HH:mm:ss)`), `00:00–23:59` hour filter, and click-to-drill-down (`Year -> Month -> Day -> Hour -> Exact second`).
     * Inline **Relative Effectivity (%)** indicator $= (\text{Interrupted Avg} \div \text{Completed Avg}) \times 100$ grounded in UV-C dose reciprocity ($H = I \times t$), rendering `N/A` when no interrupted cycles or completed baseline exist.
     * Recharts `LineChart` (cumulative `stepAfter` line in Exact mode; total + dashed interrupted series in bucketed modes), 5-second live delta polling on Today (30s on historical views), searchable `Verified UV Cycle Logs` table (`Date (PHT)`, `Exact Time (HH:mm:ss)`, `Duration`, `Status`, `Device`, `Log ID`), and quick **Export** menu (`Download PDF (Lab Report)`, `Download CSV (Exact Logs)`, `Open in Reports Page` deep-link).

---

### 6. Incident Alarms & Alert Triage (`/alerts`)
* **URL Route**: `/alerts`
* **Target Audience**: Campus Administrators (`admin` role only; field supervisors and technicians use the Klir Mobile App).
* **Purpose**: Centralized incident response center for hardware faults, water overuse, and overdue maintenance tasks.
* **Key Capabilities**:
  * **Severity-Grouped Triage**: Filter alarms by `Critical` (leaks, sensor offline), `Warning` (high usage threshold), or `Info`.
  * **1-Click Batch Acknowledgment**: Resolve individual alarms or click **Acknowledge All** to clear incident queues.
  * **Overdue Task Warnings**: Automatically highlights maintenance tasks that remain unacknowledged for $>30\text{ minutes}$.

---

### 7. Custodial Work Orders & Task Management (`/tasks`)
* **URL Route**: `/tasks`
* **Target Audience**: Campus Administrators (`admin` role only; field supervisors and technicians use the Klir Mobile App).
* **Purpose**: Full-screen, dedicated work order dispatch, technician tracking, and QA inspection hub.
* **Key Components**:
  * **Maintenance Task Operations Panel (`MaintenanceTaskPanel.tsx`)**: Full-width work order dispatch form, live task status feed, and photo-proof QA inspection actions (**Approve**, **Flag for Recheck**, or **Reassign**).
  * **Searchable Restroom Combobox (`ToiletUnitSelect.tsx`)**: Embedded inside `MaintenanceTaskPanel.tsx`, providing floor-grouped fuzzy selection across all 22 campus restrooms, 96 stalls, and the `toilet-01` hardware pilot bench.
* **Work Order Lifecycle**:
  1. `unassigned` / `pending`: Created via automation or administrative/supervisor dispatch.
  2. `acknowledged`: Technician accepted the task on their mobile app.
  3. `completed`: Technician submitted custodial checklist and uploaded before/after photo proof.
  4. `flagged`: Reviewer inspected photo proof and rejected the work with mandatory remarks.
  5. `rechecking`: Technician accepted the rejection and committed to re-cleaning.

---

### 8. System Configuration & Automation Rules (`/configuration`)
* **URL Route**: `/configuration`
* **Target Audience**: System Administrators (`admin` role only).
* **Purpose**: Control center for tuning automation parameters, managing device hardware, and printing campus QR stickers.
* **Key Modules**:
  * **Hardware Timing Configuration**: Calibrate Solenoid Pump Duration ($1-10\text{s}$), UV-C Disinfection Cycle ($3-30\text{s}$), and Departure Debounce Delay ($1-10\text{s}$).
  * **Automation Rules Engine**: Configure threshold rules:
    * *Usage-Based Dispatch*: Auto-create task when flushes exceed $N$ cycles.
    * *Continuous Flow Leak Alarm*: Trigger critical alert when flow $>0.5\text{ L/min}$ for $>45\text{s}$.
    * *Component Wear Counter*: Alert when actuator duty cycles approach rated lifespan.
  * **Campus Batch QR Generator (`CampusBatchQrModal.tsx`)**: Generate and print standardized, high-contrast QR code stickers for all 96 stalls across all campus floors with 1 click.
  * **Public Reporting Toggle**: Enable or disable QR reporting per device.

---

### 9. Community Issue Moderation (`/issue-reports`)
* **URL Route**: `/issue-reports`
* **Target Audience**: System Administrators (`admin` role only).
* **Purpose**: Review, verify, and act on crowdsourced issue reports submitted by students and faculty via stall QR codes.
* **Key Features**:
  * **Status Triage Tabs**: Quick tabs for `Pending Review`, `Confirmed`, and `Dismissed`.
  * **Photo Evidence Viewer**: Inspect high-resolution photo evidence captured during report submission.
  * **Parallel Triage Tab Prefetching**: Concurrently prefetches data for all triage tabs (`Pending Review`, `Confirmed`, `Dismissed`) on initial component mount, enabling instantaneous zero-latency tab switching without layout shift or intermediate loading text.
  * **Confirm & Auto-Dispatch**: 1-click confirmation converts the report into a high-priority custodial maintenance work order linked to that stall.
  * **Dismiss Spam**: Flag false alarms or duplicate submissions to unlock the stall for future reports.

---

### 10. Multi-Format Compliance & Export Engine (`/reports`)
* **URL Route**: `/reports`
* **Target Audience**: Campus administrators, audit teams, facility directors.
* **Purpose**: Generates institutional-grade compliance, operational, and laboratory auditing reports with browser print support and session export history.
* **Supported Export Types (5 Report Types)**:
  1. **UV Sanitization Cycle Logs (`uv_cycles`)**: Includes a live interactive `UvCycleReportCanvas` (`components/reports/UvCycleReportCanvas.tsx`) preview featuring 4 KPI tiles, Relative Effectivity strip, Recharts line graph, single-day `hour` / `minute` / `second` resolution toggle, searchable raw log table, and URL deep-link support (`?type=uv_cycles&from=...&to=...&granularity=...`).
  2. **Daily Restroom Activity (`daily`)**: Day-level operational telemetry rollup.
  3. **Restroom Usage & Water Report (`usage_summary` → API `custom`)**: Aggregated flushes, water volume, and UV metrics over custom date windows.
  4. **Cleaning & Maintenance Tasks (`maintenance_tasks`)**: Full history of work orders, completion times, and technician performance.
  5. **Supervisor Inspections (`supervisor_audit`)**: QA inspection records, approval rates, and flagged re-cleaning logs.
* **PHT-Aligned Date Presets (8 Options)**: `Today`, `This Week (Mon–Sun)`, `Last 7 Days`, `This Month`, `Last 30 Days`, `Last Month`, `This Year`, and `Custom Date Range` (up to 366 days).
* **Output Formats**:
  * **PDF (Server-Side Native PDF 1.4)**: Compiled server-side (`runtime = 'nodejs'`) as native PDF 1.4 buffers via `lib/pdf-report.tsx` with official SDCA institutional letterhead (does not depend on client-side `@react-pdf/renderer`). For `uv_cycles`, `lib/uv-lab-pdf.ts` generates an **ISO/IEC 17025 (Clause 7.8) aligned Laboratory Report PDF 1.4** featuring a native vector Line Graph, multi-font typography, repeating table headers, up to 250 verbatim PHT `HH:mm:ss` log rows, Relative Effectivity metrics, running `Page X of Y` headers/footers, 3-column formal authorization sign-off (`PREPARED BY`, `REVIEWED BY`, `APPROVED BY`), and an End-of-Report seal.
  * **CSV**: Formula-injection-safe (`escapeCsvField`) structured spreadsheet data for Microsoft Excel or Google Sheets.
  * **JSON**: Structured telemetry and audit exports for external data pipelines.

---

### 11. User Profile & Preferences (`/profile`)
* **URL Route**: `/profile`
* **Target Audience**: Authenticated Web Portal Administrators.
* **Purpose**: Renders the **Account Profile Overview** (initials avatar, full name, institutional email, role badge sourced directly from `useAuth()` rather than a direct Firestore read, and the `Klir Admin Web • v1.61.0` build badge) alongside **Notification Preferences** toggles (`criticalAlerts`, `highPriorityAlerts`). Light/Dark theme switching is controlled from the dashboard header/layout, while password resets are managed via `/portal-admin/forgot-password` or `/staff`.

---

### 12. Institutional Staff Management & Provisioning (`/staff`)
* **URL Route**: `/staff`
* **Target Audience**: Campus Administrators (`role: admin` only).
* **Purpose**: Mission-critical administrative control center for provisioning, managing, and auditing institutional custodial personnel and field supervisors without relying on public registration endpoints. All staff records are strictly scoped to the **SDCA Annex Building** without phantom facilities (`Main Campus`, `Central Storage`).
* **Key Visual Elements & Capabilities**:
  * **Header & Quick Refresh**: Single-row layout with title, descriptive subtitle, manual roster refresh button (with accessible spin state), and primary CTA `+ Add Staff Member`.
  * **Top 4 Metric KPI Cards**:
    * **Total Staff** (`Users` icon): Live count of all registered institutional employees.
    * **Supervisors** (`ShieldCheck` icon): Total active and assigned field supervisors.
    * **Technicians** (`Wrench` icon): Total active custodial maintenance personnel.
    * **Available Now** (`UserCheck` icon): Personnel not currently committed to an active task (`status: 'acknowledged'` or `'rechecking'`).
  * **Dynamic Multi-Criteria Filtering**:
    * **Search Input**: Live instant filtering by employee name or `@sdca.edu.ph` email.
    * **Role Dropdown Filter**: Quick filter across `All Roles`, `Supervisor`, `Technician`, and `Admin`.
    * **Segmented Activity Status Pills**: High-contrast filter tabs for `All Staff`, `Working on Tasks`, and `Available` (displaying dynamic live count of uncommitted staff).
  * **Staff Roster Directory Table**:
    * **Avatar & Presence Dot**: High-contrast initials badge with solid SDCA brand crimson background (`#B5121B`) paired with a live presence indicator dot: vibrant emerald (`#16A34A`) for online staff and muted slate (`#94A3B8`) for offline staff, driven by the real-time presence engine.
    * **Staff Identity**: Formatted full name and RFC-compliant institutional email.
    * **Role Indicator**: Static high-contrast pill with custom Lucide icon (`ShieldCheck` for Supervisor, `Wrench` for Technician, `ShieldAlert` for Admin). Role claims are configured during provisioning and are strictly immutable in assignment management.
    * **Assigned Facility & Shift**: Facility is strictly locked to `SDCA Annex Building`; working shift is clearly indicated as `1st`, `2nd`, or `3rd`.
    * **Workload Status**: Real-time status badge (`Available` with green dot, `On Task #TK-...` linking to active work order, or `Deactivated`).
    * **Quota-Resilient Fallback Roster**: When Cloud Firestore hits quota exhaustion, `/api/staff` and `/api/maintenance-personnel` gracefully fall back to Firebase Auth + the 7-account `KNOWN_MAINTENANCE_ACCOUNTS` roster in `lib/local-runtime-cache.ts` (including `justine@gmail.com` / Justine Lopez) so administrative and dispatch workflows remain operational.
    * **Contextual Actions Menu**:
      * **`Edit Assignment`**: Opens an accessible modal to reassign shift schedules. Role claims are immutable, the facility is locked to `SDCA Annex Building`, and only the **Assigned Shift** (`1st`, `2nd`, or `3rd`) is editable.
      * **`Send Password Reset`**: Generates and dispatches a verified password setup link directly to the employee's institutional email address via Firebase Identity Toolkit.
      * **`Deactivate / Reactivate Account`**: Toggles employee active state. Deactivating soft-disables the profile in Firestore, sets `disabled: true` in Firebase Auth, and **instantly revokes all active JWT refresh tokens** (`adminAuth.revokeRefreshTokens`), immediately booting deactivated users without erasing historical cleaning records or audit history.
      * **Administrator & Self-Protection Safeguards**: For administrator accounts and self-sessions, the `Deactivate Account` button and preceding divider are **completely omitted from the DOM** (not merely disabled), guaranteeing that administrators cannot accidentally lock themselves or peer administrators out of the management system.
  * **60s Presence Heartbeat & 2-Minute TTL Watchdog Engine**:
    * Authenticated web clients periodically dispatch a background presence heartbeat to `/api/staff/presence` every 60 seconds (coordinated with window visibility and focus states), continuously updating `lastSeen: serverTimestamp()` in Firestore.
    * Roster evaluation enforces a strict 2-minute heartbeat TTL expiration window ($\Delta t \le 120\text{s}$): personnel without an active heartbeat within 2 minutes are automatically treated as offline.
    * Live emerald (online) and slate (offline) presence dots on staff avatars update in real time across the roster.
  * **Provisioning Modal (`+ Add Staff Member`)**:
    * Clean single-dismiss `✕` modal dialog conforming to Design 3's guidelines (no duplicate header handles).
    * Inputs with strict validation: Full Name, Institutional Email (`@sdca.edu.ph`), Role Selector, Facility Assignment (locked to `SDCA Annex Building`), and Shift Assignment (`1st`, `2nd`, `3rd`).
    * **Welcome & Password Setup Checkbox**: When checked, automatically generates and emails an onboarding password setup link to the employee.
    * **Custom Claim Sync & Cache Invalidation**: `POST /api/staff` immediately writes Firebase Auth custom claims (`{ role }`) and invalidates runtime and profile caches (likewise mirrored by CLI scripts `scripts/set-admin.mjs` and `scripts/create-maintenance-accounts.mjs`).
    * **Atomic Compensation Rollback**: If Cloud Firestore profile creation encounters an error, the newly provisioned Firebase Auth user is deleted immediately, guaranteeing zero orphaned credentials.
* **Design System & Accessibility Standards**:
  * **Zero Emojis**: Uses official custom SVG Lucide icons exclusively (`Users`, `ShieldCheck`, `Wrench`, `UserCheck`, `Building2`, `Clock`, `KeyRound`, `UserX`, etc.).
  * **Zero Pulsing Dots**: No `animate-pulse` or `animate-ping`; uses static semantic color badges with high-contrast text labels.
  * **WCAG 2.2 Level AA**: Meets 4.5:1 text contrast ratios, 3:1 graphical border contrast, minimum touch targets $\ge 48\text{px}$, and keyboard navigation traps (`Escape` key modal dismissal).

---

## ⚙️ Core Platform Features Deep Dive

### 1. Autonomous Touchless Sanitation
The ESP32 microcontroller continuously polls the HC-SR04 ultrasonic sensor. When a user approaches within $30\text{ cm}$, the motorized servo swings open the lid ($0^\circ$). When the user departs and is absent for $>3000\text{ ms}$, the lid closes ($180^\circ$), the 12V solenoid valve fires a measured 3-second flush, and the 254nm UV-C lamp illuminates for 5 seconds to neutralize airborne droplets and bowl pathogens.

### 2. Continuous Telemetry Ingestion, Watchdog & MQTT Hardening
Because serverless runtimes kill long-lived TCP connections, Klir runs a dedicated **`mqtt-listener`** service on Railway (`mqtt-listener/src/index.ts`). It maintains a 24/7 TLS connection to HiveMQ Cloud (`getMqttClient()`) and coordinates three background workers:
* **Heartbeat Watchdog & Online Windows**: Monitors device heartbeats across tiered freshness boundaries — `mqtt-listener/src/alert-engine.ts` flags hardware offline after `60s` (`OFFLINE_TIMEOUT_MS`), the web portal applies a `90s` grace window (`DEVICE_HEARTBEAT_TIMEOUT_MS` in `lib/device-constants.ts`), and `uptime-tracker.ts` evaluates active session ticks within a `5-minute` window (`FIVE_MIN_MS`).
* **Retained-Packet & Payload Hardening**: `mqtt-client.ts` drops broker-retained packets (`packet?.retain`) on reconnect to prevent stale re-triggers, coalesces ultrasonic burst frames, validates completed flow frames (`isValidCompletedFlowEvent`), and enforces finite-number guards across `alert-engine.ts`, `firestore-writers.ts`, and `hardware-counters.ts`.
* **Fail-Fast Startup Validation**: `startup-config.ts` verifies that all required HiveMQ and Firebase Admin environment variables are configured with non-placeholder values before connecting.

### 3. Closed-Loop Supervisor QA Audit Workflow & Direct Accountability Lock
To prevent "ghost cleaning" (technicians marking tasks complete without cleaning) and enforce individual custodial accountability:
1. Technician finishes work, checks off tasks, and snaps a live photo.
2. The task enters the **Supervisor QA Queue**.
3. The supervisor audits the submission using zero-scroll quick filter tabs:
   * **Approve (✓)**: Formally closes the work order.
   * **Flag (⚠️)**: Rejects the task with mandatory remarks (e.g. *"Mirror uncleaned, restock hand soap"*).
   * **Direct Accountability Lock (ISO 9001 / CAPA)**: When flagged, the work order **locks directly to the original technician** who submitted it. The technician must accept the re-inspection and rectify their work. Reassignment is disabled by default to prevent task dumping.
   * **Authorized Shift-Handoff Override**: If the original technician is off-shift, on leave, or unavailable, supervisors can toggle an explicit override with a mandatory justification ($\ge 5$ characters) to reassign the task, logging a `TASK_REASSIGNED` audit record.

### 4. Automated Dispatch, Leak Anomaly & Unassigned Task Sweeper
The automation engine (`mqtt-listener/src/automation-engine.ts`) evaluates live telemetry across four rule triggers — `ultrasonic_sensor_fault`, `water_overuse`, `no_water_after_flush`, and `maintenance_due` — with Firestore-persisted recovery state (`processPendingAutomationState()` running on startup and every 5 minutes):
1. If water flows continuously at $>0.5\text{ L/min}$ for $>45\text{ seconds}$ outside of an active flush cycle, the engine logs a **Critical Leak Alert** in Cloud Firestore and dispatches an emergency plumbing work order to an active (`active !== false`) floor technician via `mqtt-listener/src/task-service.ts`.
2. High-priority Firebase Cloud Messaging (FCM) push alerts are broadcast to assigned custodial mobile devices.
3. **Unassigned Task Sweeper (`mqtt-listener/src/unassigned-task-sweeper.ts`)**: When all technicians are busy, automated tasks queue as `unassigned` and are periodically retried transactionally (default 120s sweep interval, 60s retry cadence, 120s quota backoff; tunable via env vars) until an active technician becomes available.

### 5. Campus Batch QR Generator & Printable Sheets
Facility managers can open the **Batch QR Modal** from `/configuration` to generate print-ready SVG QR codes for all 96 stalls. The generator automatically:
* Formats stickers with official SDCA campus headers and color-coded floor tags.
* Employs CSS `@media print` rules with `break-inside: avoid` for standard sticker label sheets.
* Caches generated QR codes in memory to prevent browser re-rendering lag.

### 6. Double-Action Actuator Safety Locks (Poka-Yoke)
To prevent accidental activation of high-voltage UV-C lamps or plumbing valves:
* Remote commands require a **double-action confirmation modal** with explicit slide-to-confirm triggers.
* **Ultrasonic Interlock**: If the ultrasonic sensor detects a person in the stall, manual UV-C triggering is automatically hardware-disabled to eliminate UV radiation risks.
* Sensitive configuration changes require administrative password re-verification.

### 7. Institutional Staff Provisioning & Lifecycle Security
To eliminate security vulnerabilities inherent in public self-registration endpoints in enterprise and institutional environments:
* **Tiered Governance Boundary**: The institutional Superadmin manages administrator access directly via Firebase Console. The Campus Administrator manages field supervisors and custodial technicians exclusively through the authenticated `/staff` portal.
* **Atomic Compensation Rollback**: Account provisioning executes a two-phase transaction. If Firestore staff profile creation fails after Firebase Auth creation, an automated compensation step deletes the newly created Auth user, guaranteeing zero dangling authentication records.
* **Instantaneous Session Token Revocation**: When an administrator toggles a staff member to "Deactivated", the backend marks their Firestore document `active: false`, disables the Firebase Auth account (`disabled: true`), and executes `adminAuth.revokeRefreshTokens(uid)`. This immediately invalidates active refresh tokens across both mobile and web clients, preventing unauthorized access while preserving historical work order audit logs.

### 8. 60s Presence Heartbeat & 2-Minute TTL Watchdog Engine
To maintain precise, real-time situational awareness of personnel across the campus:
* **Background Web Presence Heartbeat**: Authenticated web clients periodically dispatch a presence heartbeat via `/api/staff/presence` every 60 seconds (coordinated with browser visibility and focus state transitions), continuously updating `lastSeen: serverTimestamp()` in Cloud Firestore.
* **2-Minute Heartbeat TTL Watchdog**: The platform evaluates active staff connectivity against a strict 2-minute TTL expiration threshold ($\Delta t \le 120\text{s}$). Staff accounts without an active heartbeat within 2 minutes are automatically flagged as offline (`isOnline: false`).
* **Cross-Platform Presence Dot Indicators**: Staff avatars in the management portal render a live emerald (`#16A34A`) indicator for online personnel and a muted slate (`#94A3B8`) dot for offline personnel, seamlessly synchronizing with mobile background/foreground presence state.

### 9. Statistical Predictive Maintenance & RUL Forecasting
Engineered in `lib/predictive-maintenance.ts` and surfaced on `/analytics` for prototype hardware unit `toilet-01`:
* **Sensor-Backed Remaining Useful Life (RUL)**: Tracks cumulative wear strictly for sensor-instrumented parts — the **YF-S201 Water Flow Sensor** (rated `500 L`) and **Submersible Water Flush Pump** (rated `1,000 flushes`), omitting uninstrumented open-loop actuators. Enforces honest zero-window handling: when window usage is `0`, `dailyBurnRate` stays `0` and `estimatedDaysRemaining` / `predictedServiceDate` remain `null` (`—`) with zero fabricated fallback burn rates.
* **Split-Half Telemetry Drift Detection**: Compares baseline vs. recent half-window pump flow speeds (`L/s`, reactive alert `< 0.80 L`/flush) and HC-SR04 valid echo percentages (against `99%` baseline and consecutive failure streaks).
* **OLS Linear Regression 7-Day Forecast**: Fits $\hat{y} = m \cdot x + b$ over PHT daily flush counts to project 7-day demand and water usage alongside $R^2$ goodness-of-fit, $\pm\text{RMSE}$ margin, and savings against a `6.0 L` conventional flush fixture.
* **Proactive Alphabetical Auto-Assignment**: Dispatching maintenance from `/analytics` invokes `POST /api/tasks` with `autoAssign: true`, selecting an available active technician by lowest workload and then alphabetically (`lib/task-assignment.ts`).

### 10. Log-Backed UV Sanitization Analytics & ISO/IEC 17025 PDF Lab Reports
Powered by `lib/uv-cycle-analytics.ts`, `lib/uv-lab-pdf.ts`, `components/analytics/UvCycleAnalyticsCard.tsx`, and `components/reports/UvCycleReportCanvas.tsx`:
* **PHT Rollups & Exact Second Drill-Down**: Combines atomic `uvCyclesDaily` PHT rollups with raw `uvCycles` documents to navigate seamlessly from `Year → Month → Day → Hour → Exact (HH:mm:ss)` with 5-second live delta cursor polling on Today.
* **Duration-Based Relative Effectivity**: Computes $(\text{Interrupted Avg Duration} \div \text{Completed Avg Duration}) \times 100$ under UV-C dose reciprocity ($H = I \times t$), rendering `N/A` when no baseline or interruptions exist.
* **ISO/IEC 17025 (Clause 7.8) Laboratory PDF Engine**: Compiles native server-side PDF 1.4 reports containing a vector Line Graph, multi-font typography, repeating headers across up to 250 verbatim PHT `HH:mm:ss` rows, Relative Effectivity metrics, `Page X of Y` running footers, 3-column authorization sign-off (`PREPARED BY`, `REVIEWED BY`, `APPROVED BY`), and an End-of-Report seal.

### 11. PHT Minute-Level System Reliability & Active-Hardware SLA Tracking
Implemented across `mqtt-listener/src/uptime-tracker.ts`, `/api/analytics/system-performance`, and `components/analytics/SystemReliabilityCard.tsx`:
* **Active-Hardware Scoping**: Writes 1-minute PHT ticks into `deviceUptimeDaily` (`{deviceId}_{YYYY-MM-DD}`) exclusively for active hardware devices (`lastSeen !== null`), excluding QR-only room placeholders so SLA averages remain accurate.
* **Gap-Preserving Classification**: Evaluates daily availability against the `99.5%` SLA target while cleanly separating `Tracked SLA`, `Activity Logged` (telemetry without minute logs), and `Not Monitored` (`uptimePercent: null` gaps excluded from outage rates).

### 12. Firestore Quota Circuit Breaker & Multi-Tier Runtime Caching
To keep administrative operations online under Spark/Blaze Firestore quota spikes:
* **Server Quota Circuit Breaker & Stale Fallback (`lib/local-runtime-cache.ts`)**: Trips a 60-second global circuit breaker (`DEFAULT_QUOTA_COOLDOWN_MS = 60_000`) on `RESOURCE_EXHAUSTED`, serving bounded 250-entry TTL responses with `degraded: true` stale fallback, non-production `.local-runtime/device-cache.json` disk mirrors (shared pattern with `mqtt-listener/src/local-runtime-cache.ts`), and the 7-account `KNOWN_MAINTENANCE_ACCOUNTS` roster fallback.
* **Auth Fast-Path & Fail-Closed Profile Cache (`lib/auth-helpers.ts`)**: Maintains a 5-minute, 500-entry `userProfileCache` with custom-claim fast-path and background `setCustomUserClaims` synchronization; on quota errors falls back strictly in order `stale cache → token custom claim → adminAuth.getUser` (failing closed if disabled or missing).
* **Route TTL Caches & Client GET Coalescing (`lib/api-client.ts`)**: Client `api-client.ts` coalesces identical per-user GET requests for 8 seconds, retries 401 responses once with forced `getIdToken(true)`, and returns graceful degraded payloads on 5xx GETs. Server routes enforce bounded `.limit(...)` queries and route-level TTL caches (`15s` alerts/tasks/device-connection, `20s` issue-reports, `30s` devices/staff/maintenance-personnel/automation-rules, `60s` `auth/me` presence write throttle, `120s` analytics, `5m` UV year cache + `4s` live delta cooldown).

---

## 🔐 Role-Based Access Control (RBAC) & Security Architecture

Klir enforces strict server-side RBAC and strict platform boundary isolation:
* **Administrators (`admin`)**: Possess exclusive access to the Web Console (`/dashboard`, staff provisioning, configuration, report exports, and remote actuator controls). Barred entirely from logging into the field mobile client.
* **Supervisors (`supervisor`)**: Possess exclusive access to the Mobile App Supervisor Command Hub (`SupervisorStackNavigator`). Barred from logging into the Web Console and from executing technician checklist tabs on mobile.
* **Custodial Technicians (`maintenance` / `technician`)**: Possess exclusive access to the Mobile App Technician Workspace (`Tab.Navigator`). Barred from logging into the Web Console and from supervisor management/approval screens.
* **Zero Legacy Roles**: There are **no visitor, viewer, user, or operator roles**. All authorization policies are enforced server-side via Firebase Custom Claims and JWT Bearer verification.

| Platform Resource / Capability | `admin` | `supervisor` | `maintenance` / `technician` | `public` |
| :--- | :---: | :---: | :---: | :---: |
| **Public Stall QR Issue Reporting** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |
| **Web Dashboard Access (`/dashboard`)** | ✅ Exclusive | ❌ Blocked (Mobile Only) | ❌ Blocked (Mobile Only) | ❌ No |
| **Custodial Mobile App Access** | ❌ Blocked (Web Only) | ✅ Exclusive Command Hub | ✅ Exclusive Workspace | ❌ No |
| **Institutional Staff Management (`/staff`)** | ✅ Full | ❌ Blocked | ❌ Blocked | ❌ No |
| **Provision & Deactivate Staff Accounts** | ✅ Full | ❌ Blocked | ❌ Blocked | ❌ No |
| **Hardware Actuator Overrides (`/api/actuators/*`)** | ✅ Full | ❌ Blocked | ❌ Blocked | ❌ No |
| **Create & Dispatch Tasks** | ✅ Yes | ✅ Yes (Mobile API) | ❌ No | ❌ No |
| **Acknowledge & Complete Tasks** | ❌ No | ❌ Audit Only | ✅ Checklist + Photo (Mobile) | ❌ No |
| **Approve / Flag QA Inspections** | ✅ Yes | ✅ Yes (Mobile Hub) | ❌ No | ❌ No |
| **Moderate Public Issue Reports (`/issue-reports`)** | ✅ Full | ❌ No | ❌ No | ❌ No |
| **Manage Automation Rules (`/configuration`)** | ✅ Full | ❌ No | ❌ No | ❌ No |
| **Export Compliance Reports (PDF/CSV)** | ✅ Full | ✅ Yes (Mobile Hub) | ❌ No | ❌ No |

### Enterprise Security, Storage & Audit Safeguards (NIST SP 800-92, ISO 27001, OWASP):
* **Firestore Security Rules & Active-User Enforcement (`firestore.rules`)**:
  * **Global Active Account Gate (`isUserActive()`)**: Enforced across all protected collections, blocking accounts with `active: false` or `isActive: false` from reads/writes and preventing self-modification of `active`, `isActive`, or `role`.
  * **Audit Log Governance (`/auditLogs/{logId}`)**: Enforces `allow read: if isSupervisor();`, `allow create: if isMaintenance() && request.resource.data.get('userUid', null) == request.auth.uid;`, and `allow update, delete: if isAdmin();`.
  * **Task Ownership & Telemetry Isolation**: Includes `recheckedBy` in `isTaskOwner`, restricts `sensorReadings/{readingId}/readings/{subReadingId}` to read-only (`write: if false`), and denies all direct client access to `issueReports/**` and `publicIssueReport*` collections (mediated exclusively via server API routes).
* **Account Soft Deactivation vs. Task Deletion Lifecycle**: Staff accounts are soft-deactivated (`active: false`, Firebase Auth `disabled: true`, plus `revokeRefreshTokens`) so historical custodial records and audit trails remain intact. By contrast, `DELETE /api/tasks/[id]` performs a transactional **hard delete** that simultaneously releases technician availability and clears associated `automationTaskGuards`.
* **Cloud Storage Isolation & Upload Hardening (`storage.rules`)**:
  * `issue-report-evidence/**`: All direct client reads/writes are denied; evidence is uploaded and streamed exclusively through server-side Admin SDK routes.
  * `tasks/{taskId}/{fileName}` & `task-proofs/{taskId}/{fileName}`: Enforces `isValidTaskImageWrite` (`< 10 MB`, `image/(jpeg|jpg|png|webp)`, strict filename prefix regex `^(before|after|flag|extra|proof)_[A-Za-z0-9_.-]+\.(jpg|jpeg|png|webp)$`, and `allow delete: if false`).
  * `avatars/{userId}/{fileName}`: UID-scoped `< 5 MB` image rules with UID-scoped delete.
* **Dynamic CORS Allowlist & HTTP Security Headers (`lib/cors.ts`, `middleware.ts`)**:
  * `lib/cors.ts` dynamically whitelists deployment origins (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_APP_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, `VERCEL_URL`, `https://kliradmin.vercel.app`, and `localhost:3000/3001`).
  * `middleware.ts` injects `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection`, `Referrer-Policy`, and a strict `Content-Security-Policy` (`frame-ancestors 'self'`).
* **API & Workflow Hardening**:
  * Owner-scoped report downloads (`GET /api/reports/[id]/download` validates `meta.userId === user.uid`), CSV formula-injection neutralization (`escapeCsvField`), and strict ISO date-range bounds (`lib/date-utils.ts`, max 366 days).
  * Transactional `flag-task` validating `https://` `flagPhotoUrls` (max 10); assignee/broadcast ownership verification on `accept-recheck`; active `maintenance`/`technician` target validation on `reassign-task`; rate-limited `password-reset/confirm` (10/15m) with HIBP breach checks for passwords $\ge 12$ characters.
* **Decommissioned Public Self-Registration**: In accordance with institutional data policies, self-service registration (`/portal-admin/register`) is disabled; all accounts require administrative provisioning.
* **No Auth Secrets in Cookies**: Firebase ID tokens remain exclusively in Firebase Auth's IndexedDB storage (never stored in cookies), preventing XSS token theft. A non-secret boolean presence flag cookie (`auth-token=1`, `sameSite: 'lax'`) is set solely to support SSR root redirection (`app/page.tsx`).
* **Per-IP & Per-User Rate Limiting & Zod Validation**: Critical API routes enforce `lib/rate-limit.ts` throttling and strict payload validation via Zod schemas (`lib/schemas.ts`).

---

## 📋 Comprehensive REST API Reference (66 Endpoints)

Across **53 Next.js App Router route files**, Klir exposes **66 distinct REST endpoints** (**67 HTTP handlers**, counting the `PUT` alias re-exported alongside `PATCH` on `/api/tasks/[id]`). All routes reside under `/api/` and require an `Authorization: Bearer <ID_TOKEN>` header unless explicitly marked `Public` or `Cron Secret`.

### 1. Actuators & Remote Overrides (5 Endpoints)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/actuators/pump` | `admin` | Manually fire solenoid flush valve (`"ON"` / `"OFF"`) |
| `POST` | `/api/actuators/uv` | `admin` | Start / abort manual UV-C disinfection cycle |
| `POST` | `/api/actuators/lid/open` | `admin` | Move servo motor to open lid ($0^\circ$) |
| `POST` | `/api/actuators/lid/close` | `admin` | Move servo motor to close lid ($180^\circ$) |
| `POST` | `/api/actuators/reset` | `admin` | Issue hardware watchdog software reset |

### 2. Alarms & Incident Triage (4 Endpoints)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/alerts` | `admin`, `supervisor` | Query active and historical threshold alarms (15s TTL cache) |
| `POST` | `/api/alerts` | `admin`, `supervisor` | Create an incident alert (rate-limited: 30 requests/min) |
| `POST` | `/api/alerts/[id]/acknowledge` | `admin`, `supervisor` | Mark an individual alert as resolved |
| `POST` | `/api/alerts/acknowledge-all` | `admin` | Batch acknowledge all unresolved alerts |

### 3. Analytics & Telemetry (5 Endpoints)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/analytics/dashboard` | `admin`, `supervisor` | PHT-bucketed executive KPI metrics with 120s cache & quota-circuit fallback |
| `GET` | `/api/analytics/flush-patterns` | `admin`, `supervisor` | PHT 24-hour & daily flush distribution with runtime cache & quota fallback |
| `GET` | `/api/analytics/water-usage` | `admin`, `supervisor` | Zero-filled PHT daily water consumption & conservation metrics with quota fallback |
| `GET` | `/api/analytics/system-performance` | `admin`, `supervisor` | PHT minute-level `uptimeLogs`/`uptimeSummary`, active-hardware live snapshot, and `predictiveMaintenance` (RUL, pump/ultrasonic drift, 7-day OLS forecast, optional `includeCampusRisk`) |
| `GET` | `/api/analytics/uv-cycles` | `admin`, `supervisor` | Log-backed PHT UV analytics supporting period drill-down (`period=day\|week\|month\|year`, `date`, `granularity=hour\|minute\|second`, `hour`, `since` delta cursor, `refresh`) and custom range mode (`from`, `to`, max 366d) via `uvCyclesDaily` rollups & quota-cache fallback |

### 4. Authentication & Staff Identity (6 Endpoints)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/login` | Public | Authenticate user with normalized anti-enumeration invalid-credential errors |
| `POST` | `/api/auth/register` | `admin` | Provision staff account with RFC check, HIBP check, and atomic rollback |
| `POST` | `/api/auth/logout` | Authenticated | Invalidate current user session |
| `GET` | `/api/auth/me` | Authenticated | Retrieve authenticated profile & RBAC role (60s presence write throttle) |
| `POST` | `/api/auth/password-reset/request` | Public | Request password reset verification link |
| `POST` | `/api/auth/password-reset/confirm` | Public | Complete password reset with code (rate-limited 10/15m + HIBP check for $\ge 12$ chars) |

### 5. Automation Rules Engine (5 Endpoints)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/automation-rules` | `admin`, `supervisor` | List automated threshold dispatch rules (30s TTL cache) |
| `POST` | `/api/automation-rules` | `admin` | Create a new automated dispatch rule |
| `PUT` | `/api/automation-rules/[id]` | `admin` | Update rule thresholds, intervals, or status |
| `DELETE` | `/api/automation-rules/[id]` | `admin` | Delete an automation rule |
| `POST` | `/api/automation-rules/[id]/reset-counter` | `admin` | Reset trigger cycle activation counter |

### 6. Campus Devices & Roster (7 Endpoints)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/devices` | `admin`, `supervisor`, `maintenance` | List all registered SDCA restroom devices (30s TTL cache) |
| `POST` | `/api/devices` | `admin` | Register a new restroom device or stall |
| `GET` | `/api/devices/[id]` | `admin`, `supervisor`, `maintenance` | Fetch device hardware specifications and configuration |
| `PUT` | `/api/devices/[id]` | `admin`, `supervisor` | Update device settings (`publicReportingEnabled` updates restricted to `admin`) |
| `DELETE` | `/api/devices/[id]` | `admin` | Remove a registered restroom device |
| `GET` | `/api/devices/[id]/status` | `admin`, `supervisor`, `maintenance` | Real-time ESP32 online/offline connectivity (15s TTL cache) |
| `GET` | `/api/maintenance-personnel` | `admin`, `supervisor`, `maintenance` | Real-time technician roster with live workload counts & quota fallback |

### 7. Custodial Notes (2 Endpoints)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/maintenance-notes` | `admin`, `supervisor`, `maintenance` | Query custodial log entries for a restroom |
| `POST` | `/api/maintenance-notes` | `admin`, `supervisor`, `maintenance` | Add custodial note to a restroom or work order |

### 8. Public QR Stall Issue Reporting (7 Endpoints)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/public/issue-reports` | `admin` | Admin diagnostic health check (Firebase Admin, Firestore, GCS bucket, fingerprint secret) |
| `POST` | `/api/public/issue-reports` | Public | Submit stall issue report with live camera photo proof (6 MiB ceiling, HMAC IP fingerprint) |
| `GET` | `/api/issue-reports` | `admin` | Query crowdsourced reports by status (20s TTL cache) |
| `POST` | `/api/issue-reports/[id]/confirm` | `admin` | Confirm report and automatically dispatch work order |
| `POST` | `/api/issue-reports/[id]/dismiss` | `admin` | Dismiss invalid or duplicate report |
| `GET` | `/api/issue-reports/[id]/evidence/[submissionId]` | `admin` | Stream captured photo evidence from private cloud storage |
| `GET` | `/api/cron/public-issue-report-jobs` | Cron Secret | Daily Vercel Cron recovery & escalation job (`Authorization: Bearer <CRON_SECRET>` via SHA-256 `timingSafeEqual`; fails closed 503 if unset, 401 if invalid) |

### 9. Compliance Reports & PDF Exports (2 Endpoints)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/reports/generate` | `admin`, `supervisor` | Rate-limited server-side report compiler (`daily`, `weekly`, `monthly`, `custom`, `maintenance_tasks`, `supervisor_audit`, `uv_cycles` with optional `granularity`, `hour`, `deviceId`) outputting native PDF 1.4 / ISO 17025 lab PDF, formula-safe CSV, or JSON |
| `GET` | `/api/reports/[id]/download` | `admin`, `supervisor` (owner-scoped) | Re-generates and streams stored reports (including `uv_cycles`) in `pdf`, `csv`, or `json`; strictly scoped to `meta.userId === user.uid` |

### 10. Sensor Telemetry & Calibration (3 Endpoints)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/sensors/[id]/readings` | `admin`, `supervisor`, `maintenance` | Historical time-series sensor data |
| `GET` | `/api/sensors/[id]/stats` | `admin`, `supervisor`, `maintenance` | Aggregated sensor statistics and averages |
| `PUT` | `/api/sensors/[id]/config` | `admin`, `supervisor` | Update sensor sampling rate and debounce thresholds |

### 11. Supervisor QA & Work Order Dispatch (15 Endpoints / 16 Handlers)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/tasks` | `admin`, `supervisor`, `maintenance` | Query work orders with status, priority, and assignee filters (15s TTL cache) |
| `POST` | `/api/tasks` | `admin`, `supervisor` | Create work order with metadata enrichment and optional `autoAssign: true` (lowest-workload alphabetical technician selection returning `{ taskId, status, assignedTo, assignedToName }`) |
| `POST` | `/api/tasks/create` | `admin`, `supervisor` | Alternate dispatch route with device metadata resolution |
| `GET` | `/api/tasks/[id]` | `admin`, `supervisor`, `maintenance` | Retrieve single task record and timeline history |
| `PATCH` / `PUT` | `/api/tasks/[id]` | `admin`, `supervisor`, or creator/assignee (pending) | Update task instructions, priority, or assignment (`PATCH` primary handler, `PUT` exported alias) |
| `DELETE` | `/api/tasks/[id]` | `admin`, `supervisor` | Transactionally hard-delete a work order, release technician availability, and clear `automationTaskGuards` |
| `POST` | `/api/tasks/[id]/acknowledge` | `admin`, `supervisor`, `maintenance` | Record technician acknowledgment timestamp (`requireMaintenance`) |
| `POST` | `/api/tasks/[id]/accept-recheck` | `admin`, `supervisor`, `maintenance` | Acknowledge flagged task and commit to re-cleaning (`requireMaintenance`; enforces assignee/broadcast ownership for non-privileged roles) |
| `POST` | `/api/tasks/[id]/complete` | `admin`, `supervisor`, `maintenance` | Submit completion checklist, notes, and photo proof (`requireMaintenance`) |
| `POST` | `/api/tasks/register-token` | `admin`, `supervisor`, `maintenance` | Register device FCM push notification token (`requireMaintenance`) |
| `POST` | `/api/tasks/unregister-token` | Authenticated | Remove caller's `fcmToken` from Firestore on logout/device unbind |
| `POST` | `/api/tasks/cleanup-spam` | `admin`, `supervisor` | Batch cleanup of legacy automated spam tasks |
| `POST` | `/api/supervisor/approve-task` | `admin`, `supervisor` | Formally approve a completed maintenance task |
| `POST` | `/api/supervisor/flag-task` | `admin`, `supervisor` | Transactionally flag task with mandatory remarks and validated `https://` `flagPhotoUrls` (max 10) |
| `POST` | `/api/supervisor/reassign-task` | `admin`, `supervisor` | Reallocate work order to a verified active `maintenance`/`technician` target |

### 12. Staff Management & Account Lifecycle (5 Endpoints)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/staff` | `admin` | Query comprehensive roster with active task workload, shift, presence, and quota fallback (30s TTL cache) |
| `POST` | `/api/staff` | `admin` | Provision new employee account (Firebase Auth + custom `{ role }` claims + Firestore) with atomic rollback & cache invalidation |
| `PATCH` | `/api/staff/[id]` | `admin` | Update shift or toggle active state with instant refresh token revocation |
| `POST` | `/api/staff/[id]` | `admin` | Generate and dispatch verified password setup link to employee email |
| `POST` | `/api/staff/presence` | `admin`, `supervisor`, `maintenance` | Record 60-second client presence heartbeat (`lastSeen`) |

---

## 🎨 Design System & Accessibility (WCAG 2.2 AA)

The web dashboard is styled according to the **SDCA Institutional Brand Palette** and fully conforms to **WCAG 2.2 Level AA Accessibility Standards**.

### SDCA Color Tokens

| Token | Hex Value | Semantic Usage |
| :--- | :--- | :--- |
| **`sdca-red`** | `#B5121B` | Primary action buttons, brand headers, active tab highlights |
| **`sdca-darkred`** | `#8F0D16` | Hover states, brand accents, modal header gradients |
| **`sdca-gold`** | `#C9A227` | Accent badges, focus rings, warning indicators |
| **`hydro-cyan`** | `#0284C7` | Water telemetry, flow rate indicators, dual-flush badges |
| **`sanitize-indigo`** | `#6366F1` | UV-C disinfection indicators and status pill badges |
| **`operational-green`** | `#10B981` | Online heartbeat status, completed task badges, QA approved chip |
| **`advisory-amber`** | `#F59E0B` | Pending task alerts, maintenance notifications, QA pending chip |
| **`critical-crimson`** | `#EF4444` | Sensor anomaly alarms, continuous leak warnings, QA flagged chip |

### Accessibility Features:
* **WCAG 1.4.3 (Contrast Minimum)**: All text elements exceed $4.5:1$ contrast against light and dark backgrounds.
* **WCAG 1.4.10 (Reflow)**: Responsive layouts adapt down to $320\text{px}$ without clipping text or requiring dual-axis scrolling.
* **WCAG 2.1.1 (Keyboard Navigation)**: Full keyboard support (`Tab`, `ArrowKeys`, `Enter`, `Esc`) across all modals, comboboxes, and tables.
* **WCAG 4.1.2 (Name, Role, Value)**: Complete ARIA landmarks (`role="combobox"`, `role="listbox"`, `aria-live="polite"`) across dynamic telemetry feeds.

---

## ⚙️ Local Installation & Development Setup

### 1. Prerequisites
* **Node.js**: `v20.x` or `v22.x` (LTS)
* **npm**: `v10.x` or higher
* **Firebase Project**: Firestore, Authentication, and Firebase Storage enabled
* **HiveMQ Cloud Cluster**: Port 8883 (TLS enabled)

### 2. Clone & Install Dependencies
```powershell
# Clone the repository
git clone https://github.com/JamesCarl04/Smart-Flush-Web-App.git
cd Smart-Flush-Web-App

# Install Next.js root web dependencies
npm install

# Install standalone MQTT listener dependencies
cd mqtt-listener
npm install
cd ..
```

### 3. Configure Environment Variables
Create `.env` in the root directory (matching `.env.example`):

```env
# ── Public Firebase Client SDK & Site Origin ────────────────
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=klir-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=klir-project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=klir-project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=526260279429
NEXT_PUBLIC_FIREBASE_APP_ID=1:526260279429:web:...
NEXT_PUBLIC_APP_URL=http://localhost:3000

# ── Firebase Admin SDK (Server-Side Only) ───────────────────
FIREBASE_ADMIN_PROJECT_ID=klir-project
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-fbsvc@klir-project.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQ...\n-----END PRIVATE KEY-----\n"
FIREBASE_STORAGE_BUCKET=klir-project.firebasestorage.app

# ── Public QR Issue Reporting & Vercel Cron Secrets ─────────
PUBLIC_REPORT_FINGERPRINT_SECRET=replace-with-long-random-hmac-secret
PUBLIC_REPORT_TRUSTED_IP_HEADER=x-vercel-forwarded-for
CRON_SECRET=replace-with-separate-long-random-cron-secret

# ── HiveMQ Cloud MQTT Broker ────────────────────────────────
MQTT_BROKER_URL=your-cluster.s1.eu.hivemq.cloud
MQTT_USERNAME=hardware_push
MQTT_PASSWORD=YourMqttPassword
MQTT_PORT=8883
MQTT_DEVICE_ID=toilet-01

# ── Optional Railway Listener Write-Throttling & Sweeper ────
DEVICE_LAST_SEEN_MIN_UPDATE_INTERVAL_MS=30000
ULTRASONIC_MIN_WRITE_INTERVAL_MS=15000
ULTRASONIC_MIN_CHANGE_CM=2
MAINTENANCE_ALERT_CHECK_INTERVAL_MS=60000
AUTOMATION_RULES_CACHE_MS=60000
AUTOMATION_UNASSIGNED_SWEEP_MS=15000
AUTOMATION_UNASSIGNED_RETRY_MS=60000
AUTOMATION_QUOTA_BACKOFF_MS=120000
```

Create `mqtt-listener/.env` for the background ingestion worker (validated at boot by `mqtt-listener/src/startup-config.ts`, which fails fast on missing or placeholder credentials):
```env
MQTT_BROKER_URL=your-cluster.s1.eu.hivemq.cloud
MQTT_USERNAME=hardware_push
MQTT_PASSWORD=YourMqttPassword
MQTT_PORT=8883
MQTT_DEVICE_ID=toilet-01
FIREBASE_ADMIN_PROJECT_ID=klir-project
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-fbsvc@klir-project.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQ...\n-----END PRIVATE KEY-----\n"

# Optional Firestore write-throttling & automation sweeper tuning
DEVICE_LAST_SEEN_MIN_UPDATE_INTERVAL_MS=30000
ULTRASONIC_MIN_WRITE_INTERVAL_MS=15000
ULTRASONIC_MIN_CHANGE_CM=2
MAINTENANCE_ALERT_CHECK_INTERVAL_MS=60000
AUTOMATION_RULES_CACHE_MS=60000
AUTOMATION_UNASSIGNED_SWEEP_MS=15000
AUTOMATION_UNASSIGNED_RETRY_MS=60000
AUTOMATION_QUOTA_BACKOFF_MS=120000
```

### 4. Run Development Servers
Run both the Web Dashboard and the MQTT Ingestion Listener concurrently:
```powershell
npm run dev
```

Or run them individually in separate terminal sessions:
```powershell
# Terminal 1: Next.js Web Dashboard with Turbopack (Port 3000)
npm run dev:web

# Terminal 2: MQTT Listener Background Ingestion Bridge
npm run dev:listener
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Automated Git SemVer Release Engine
Klir Web features an automated, zero-dependency release engine (`scripts/release.js`) that analyzes Conventional Commits across the repository to determine semantic version increments (currently `v1.61.0`, with dynamic build counts computed from `git rev-list --count HEAD`):

```powershell
# Preview release version bump without touching files (dry run)
npm run version:check

# Execute release: updates package.json, prepends CHANGELOG.md, and creates git release tag
npm run release
```

---

## 🚢 Production Deployment Architecture (Vercel + Railway)

Because serverless environments terminate long-lived TCP connections, the production deployment is decoupled across Vercel (web + scheduled cron) and Railway (24/7 MQTT worker):

| Service Component | Hosting Platform | Runtime Model | Responsibility |
| :--- | :--- | :--- | :--- |
| **Web Dashboard & API Routes** | **Vercel** | Serverless Edge / Node.js | User authentication, 66 REST endpoints, dashboard UI, server-side PDF 1.4 exports, actuator dispatch |
| **Scheduled Recovery Cron** | **Vercel Cron** (`vercel.json`) | Daily Schedule (`0 0 * * *`) | Invokes `GET /api/cron/public-issue-report-jobs` with `Authorization: Bearer <CRON_SECRET>` |
| **MQTT Ingestion Worker** | **Railway** (`railway.json`) | 24/7 Persistent Container (`RAILPACK`) | Long-lived TLS MQTT connection to HiveMQ, Firestore ingestion, PHT uptime SLA tracking, unassigned task sweeper, FCM alerts |

### Deploying the Web App & Cron to Vercel:
1. Connect this repository to [Vercel](https://vercel.com) and configure all server-side and `NEXT_PUBLIC_*` environment variables (including `CRON_SECRET`, `PUBLIC_REPORT_FINGERPRINT_SECRET`, and `PUBLIC_REPORT_TRUSTED_IP_HEADER=x-vercel-forwarded-for`).
2. `vercel.json` automatically provisions the daily `0 0 * * *` cron job targeting `/api/cron/public-issue-report-jobs`.

### Deploying the MQTT Listener to Railway:
1. Connect this repository to [Railway.app](https://railway.app). `railway.json` uses `builder: "RAILPACK"` with root-aware `mqtt-listener` build/start commands (also runnable locally via `npm run railway:listener:build` and `npm run railway:listener:start`) and `ON_FAILURE` restart policy (max 10 retries).
2. Alternatively, set **Root Directory** to `mqtt-listener` with **Start Command** `npm run start:prod`.
3. Copy the environment variables from `mqtt-listener/.env` into Railway's Variables settings.

---

## 🧪 Testing, Diagnostics & Code Quality

* **Web Jest Test Suite**: **581/581 tests passing across 59 suites** (43 unit suites + 16 integration suites).
* **MQTT Listener Jest Test Suite**: **74/74 tests passing across 10 suites** (`mqtt-listener/src/*.test.ts`).
* **Playwright End-to-End Suite**: **21 browser tests across 2 specs** (`e2e/auth.spec.ts` [8 tests], `e2e/dashboard.spec.ts` [13 tests]).
* **ESLint Enforcement (`eslint.config.mjs`)**: Strictly enforces `@/` path aliases (disallowing `../*` parent imports across linted workspace files) and `unused-imports/no-unused-imports`.

```powershell
# Run web Jest unit and integration suites (581 tests across 59 suites)
npm test -- --watchAll=false
npm run test:ci

# Run web integration tests serially
npm run test:integration

# Run standalone mqtt-listener Jest suites (74 tests across 10 suites)
npm --prefix mqtt-listener test

# Run Jest in watch mode during development
npm test

# Run Playwright End-to-End browser tests (headless or interactive UI)
npm run test:e2e
npm run test:e2e:ui

# Run ESLint validation and production Next.js build verification
npm run lint
npm run build

# Run dependency security vulnerability audit (moderate+ threshold)
npm run test:security

# Preview or apply MQTT automation state reconciliation
npm run automation:reconcile
npm run automation:reconcile:apply
```

---

## 🪟 Hardware & Windows Troubleshooting Guide

### 1. Arduino IDE Upload Error (`COM port is busy` / `PermissionError 13`)
* **Cause**: The Arduino Serial Monitor or another terminal is holding the COM port.
* **Fix**: Close the Serial Monitor before clicking **Upload (➔)**. If still locked, unplug and replug the USB cable.

### 2. ESP32 Bootloader Mode (Manual Flash)
* When Arduino shows `Connecting........_____........`:
* Press and hold the **`BOOT` (IO0)** button on the ESP32 for 2 seconds, then release.

### 3. Garbled Characters on Serial Monitor
* **Cause**: Baud rate mismatch or voltage drops during WiFi transmission.
* **Fix**:
  1. Confirm baud rate is set to `115200` in the Serial Monitor.
  2. Add `Serial.flush()` before network calls.
  3. Power the servo from an external $5\text{V} \ge 2\text{A}$ supply with a $470\mu\text{F}$ capacitor.

### 4. PowerShell Script Execution Policy Blocker
If Windows blocks running `npm` or `node` scripts:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
```

### 5. Firebase Admin Private Key Formatting
When configuring `FIREBASE_ADMIN_PRIVATE_KEY` in `.env`, ensure newline characters (`\n`) are preserved:
```env
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n"
```

### 6. Role-Based Access Control Rejection (`Access denied...`)
* **Symptom**: Logging in at `/portal-admin/login` yields: *"Access denied. The web portal is reserved exclusively for Administrators. Supervisors and Maintenance technicians must use the Klir Mobile App."*
* **Cause**: The authenticated account has role `supervisor`, `maintenance`, or `technician`.
* **Fix**: By design, the Web Portal is restricted exclusively to campus Administrators (`admin`). Field Supervisors and Custodial Technicians must use the **Klir Mobile App**. To grant web administrative rights, update the user's role to `admin` using the institutional staff management portal (`/staff`) or the Firebase Admin SDK.

---

## 📂 Repository Directory & File Map

```text
Smart-Flush-Web-App/
├── __tests__/                           # Jest test suites (581 tests across 59 suites)
│   ├── helpers/                         # Shared test fixtures & Firebase/API mocks
│   ├── integration/                     # 16 integration test suites
│   └── unit/                            # 43 unit test suites
├── app/
│   ├── (dashboard)/                     # Protected admin dashboard pages
│   │   ├── alerts/page.tsx              # System alarms & threshold incident logs
│   │   ├── analytics/page.tsx           # PHT analytics, SLA uptime, predictive RUL & UV logs
│   │   ├── configuration/page.tsx       # Automation rules, device registry & batch QR
│   │   ├── dashboard/page.tsx           # Operations command center & live hardware telemetry
│   │   ├── issue-reports/page.tsx       # Admin-only public report triage & photo review
│   │   ├── profile/page.tsx             # Account profile overview & alert preferences
│   │   ├── reports/page.tsx             # Server-side PDF 1.4 / ISO 17025, CSV & JSON exports
│   │   ├── staff/page.tsx               # Institutional staff roster & provisioning hub
│   │   ├── tasks/page.tsx               # Dedicated full-width work orders hub
│   │   └── layout.tsx                   # Admin role gate, navigation, header & live badges
│   ├── api/                             # 53 route files / 66 REST endpoints (67 HTTP handlers)
│   │   ├── actuators/                   # Pump, UV, Lid open/close, reset routes
│   │   ├── alerts/                      # Alarm querying, creation & acknowledgment
│   │   ├── analytics/                   # 5 PHT telemetry routes (incl. uv-cycles/route.ts)
│   │   ├── auth/                        # Login, registration, logout, profile & password reset
│   │   ├── automation-rules/            # Threshold rule CRUD & counter resets
│   │   ├── cron/                        # Daily Vercel Cron public issue report recovery job
│   │   ├── devices/                     # SDCA device CRUD & real-time status
│   │   ├── issue-reports/               # Community report moderation & private photo streaming
│   │   ├── maintenance-notes/           # Restroom custodial log entries
│   │   ├── maintenance-personnel/       # Real-time technician roster & workload queries
│   │   ├── public/                      # Zero-login QR submission & admin health check
│   │   ├── reports/                     # Server-side report generation & owner-scoped download
│   │   ├── sensors/                     # Sensor readings, stats & calibration config
│   │   ├── staff/                       # Staff roster, provisioning, presence & lifecycle
│   │   ├── supervisor/                  # Supervisor approve, flag & reassign routes
│   │   └── tasks/                       # Task CRUD, auto-assign, mobile lifecycle & FCM tokens
│   ├── portal-admin/                    # Admin login, disabled registration notice, password reset
│   ├── report/[deviceId]/               # Public mobile stall QR issue report page (?demo=1 in dev)
│   ├── globals.css                      # Tailwind styling & custom scrollbars
│   ├── layout.tsx                       # Root HTML shell & auth/theme provider wrappers
│   └── page.tsx                         # Public institutional landing page
├── components/                          # Reusable UI components
│   ├── analytics/
│   │   ├── SystemReliabilityCard.tsx    # PHT minute-level active-hardware SLA chart & log
│   │   └── UvCycleAnalyticsCard.tsx     # Multi-period PHT UV drill-down & Relative Effectivity
│   ├── configuration/
│   │   ├── CampusBatchQrModal.tsx       # Print-ready QR sheet generator for 96 stalls
│   │   └── PublicReportingControls.tsx  # Device QR preview and enable/disable toggle
│   ├── dashboard/
│   │   ├── ActiveTasksSummary.tsx       # Active custodial work orders summary widget
│   │   ├── ActivityFeed.tsx             # Live stream of telemetry & task events
│   │   ├── ControlPanel.tsx             # Actuator buttons with Poka-Yoke safety modals
│   │   ├── DashboardToast.tsx           # Non-blocking accessible toast alerts
│   │   ├── MaintenanceTaskPanel.tsx     # Dispatch form & live task status feed
│   │   ├── RestroomMaintenanceNotes.tsx # Restroom notes history modal
│   │   ├── StatCards.tsx                # Live hardware cards (Mode, Distance, Flow, Link)
│   │   └── ToiletUnitSelect.tsx         # Searchable floor-grouped restroom combobox
│   ├── reports/
│   │   └── UvCycleReportCanvas.tsx      # Interactive UV lab report preview & log canvas
│   └── SocialShare.tsx                  # Institutional sharing metadata helper
├── contexts/                            # React context providers
│   ├── AuthContext.tsx                  # Firebase Auth session & custom claim state
│   └── ThemeContext.tsx                 # Light / Dark theme state provider
├── docs/                                # User manuals, checklists & engineering specs
│   ├── web-app-user-manual.{md,pdf}     # Administrator Web Portal User Manual (v1.61.0)
│   ├── mobile-app-user-manual.{md,pdf}  # Klir Mobile User Manual (SF-MAN-MOB-002, v1.24.4)
│   ├── system-flow-overview.{md,pdf}    # Plain-language system architecture & flow overview
│   ├── automation-deployment-checklist.md
│   ├── public-issue-reporting-deployment.md
│   └── superpowers/                     # Design specs and implementation plans
├── e2e/                                 # Playwright E2E browser tests (21 tests across 2 specs)
│   ├── auth.spec.ts                     # Authentication & RBAC gate specs (8 tests)
│   └── dashboard.spec.ts                # Operations dashboard workflow specs (13 tests)
├── hooks/                               # Custom React hooks
│   ├── useActivityFeed.ts               # Chronological telemetry & task feed hook
│   ├── useAlerts.ts                     # Real-time alarm subscription
│   ├── useAnalytics.ts                  # PHT analytics, SLA & predictive forecast hook
│   ├── useAuth.ts                       # Firebase user state & role resolution
│   ├── useDeviceStatus.ts               # Real-time ESP32 link monitor
│   ├── useMaintenancePersonnel.ts       # Technician roster state hook
│   ├── usePresentationMode.ts           # Presentation/demo session helper
│   ├── useProfile.ts                    # User profile & alert preferences hook
│   ├── useSensorData.ts                 # Live sensor telemetry with hidden-tab pause
│   ├── useSystemState.ts                # Derived hardware state with 15s freshness expiry
│   ├── useTasks.ts                      # Live task subscription hook
│   └── useUvCycleAnalytics.ts           # Multi-period UV drill-down & 5s delta polling
├── lib/                                 # Server & client utility libraries
│   ├── admin-navigation.ts              # Dynamic sidebar navigation builder by role
│   ├── alert-engine.ts                  # Alert generation and threshold verification
│   ├── api-client.ts                    # Authenticated fetch wrapper (8s GET cache, 401 retry)
│   ├── auth-helpers.ts                  # Server token/RBAC verification & 5m profile cache
│   ├── automation-rule-config.ts        # Automation rule triggers and schemas
│   ├── cors.ts                          # Dynamic deployment CORS origin allowlist
│   ├── date-utils.ts                    # PHT & ISO date range validation (max 366 days)
│   ├── device-connection.ts             # Cached hardware connectivity status resolver
│   ├── device-constants.ts              # Freshness (15s), flow threshold (0.05) & 90s heartbeat window
│   ├── error-utils.ts                   # Standardized API error serialization helpers
│   ├── fcm.ts                           # Firebase Cloud Messaging push alerts
│   ├── firebase-admin-config.ts         # Server Firebase Admin env & bucket resolver
│   ├── firebase-admin.ts                # Server Firebase Admin SDK singleton
│   ├── firebase.ts                      # Client Firebase SDK initialization
│   ├── firestore-writers.ts             # Hardened telemetry & atomic PHT rollup writers
│   ├── generate-og-png.ts               # OpenGraph banner PNG generator
│   ├── hardware-counters.ts             # Maintenance hardware counter manager
│   ├── issue-report-moderation.ts       # Issue report triage & work order conversion
│   ├── local-runtime-cache.ts           # 60s Firestore quota circuit breaker, TTL & roster cache
│   ├── maintenance-note-{service,types}.ts # Custodial note persistence & domain types
│   ├── mqtt-client.ts & mqtt-publish.ts # Web-side HiveMQ MQTT publisher & client helpers
│   ├── password-reset-email.ts          # Password reset delivery & link builder
│   ├── password-validator.ts            # Password strength & HIBP breach screening
│   ├── pdf-report.tsx                   # Server-side native PDF 1.4 compliance report generator
│   ├── predictive-maintenance.ts        # Sensor-backed RUL, drift detection & OLS 7d forecast
│   ├── public-issue-report-runtime.ts   # Server GCS evidence upload & admin notification hooks
│   ├── public-issue-reports.ts          # Public intake validation, HMAC fingerprinting & dedupe
│   ├── public-report-qr.ts              # QR code URL and filename generators
│   ├── rate-limit.ts                    # In-memory IP and user rate limiter
│   ├── restrooms.ts                     # Master directory of 22 rooms & 96 stalls
│   ├── schemas.ts                       # Zod validation schemas for API payloads
│   ├── sensor-freshness.ts              # Timestamp freshness check expiring transient flow/UV events
│   ├── site-url.ts & social-share.ts    # Canonical site URL & sharing metadata helpers
│   ├── staff-workload.ts                # Active technician workload evaluator
│   ├── task-assignment.ts               # Lowest-workload alphabetical technician selector
│   ├── task-{lifecycle,service,status,types}.ts # Work order state machine & domain services
│   ├── uv-cycle-analytics.ts            # PHT UV period/range aggregation & Relative Effectivity
│   ├── uv-lab-pdf.ts                    # ISO/IEC 17025 native vector PDF 1.4 UV lab report engine
│   └── viewed-alerts.ts                 # Client viewed-alert tracking state
├── mqtt-listener/                       # Standalone 24/7 Railway ingestion service
│   ├── src/
│   │   ├── alert-engine.ts              # Evaluates rules, finite-number guards & 60s watchdog
│   │   ├── automation-engine.ts         # 4-trigger rule evaluator with persisted recovery state
│   │   ├── automation-policy.ts         # Automation cooldown, threshold & deduplication policy
│   │   ├── fcm.ts                       # Firebase Cloud Messaging push alerts
│   │   ├── firebase-admin.ts            # Listener Firebase Admin SDK bootstrap
│   │   ├── firestore-writers.ts         # Throttled telemetry writers & PHT UV rollups
│   │   ├── hardware-counters.ts         # Maintenance hardware counter manager
│   │   ├── index.ts                     # Process bootstrap, workers & graceful shutdown
│   │   ├── local-runtime-cache.ts       # Local disk mirroring & quota circuit helper
│   │   ├── mqtt-client.ts               # HiveMQ TLS singleton, retained-packet guard & burst router
│   │   ├── reconcile-automation-state.ts # CLI entry point for automation state reconciliation
│   │   ├── reconciliation.ts            # Stale automation guard & counter reconciliation logic
│   │   ├── startup-config.ts            # Fail-fast env & placeholder validator
│   │   ├── task-service.ts & task-types.ts # Active-technician dispatch & task definitions
│   │   ├── unassigned-task-sweeper.ts   # Periodic transactional unassigned task retry sweeper
│   │   ├── uptime-tracker.ts            # 1-min PHT SLA aggregator writing deviceUptimeDaily
│   │   └── *.test.ts                    # 10 colocated Jest suites (74/74 tests passing)
│   ├── package.json
│   └── tsconfig.json
├── public/                              # Static brand icons, manifest & OpenGraph banners
├── scripts/                             # Provisioning, dev orchestration & release scripts
│   ├── create-maintenance-accounts.mjs  # Provision field staff + sync Auth custom claims
│   ├── dev-all.cmd & dev-all.js         # Concurrently boot Next.js web and MQTT listener
│   ├── release.js                       # Automated Conventional Commits SemVer release engine
│   ├── set-admin.mjs                    # Quota-resilient admin role & custom claim sync CLI
│   └── set-password.mjs                 # Administrative credential reset CLI
├── types/                               # TypeScript domain type definitions
├── middleware.ts                        # Security headers (CSP, X-Frame-Options, nosniff)
├── firestore.rules                      # RBAC, isUserActive(), auditLogs & private intake rules
├── storage.rules                        # GCS isolation (issue-report-evidence deny, task regex)
├── firestore.indexes.json               # Composite Firestore index definitions
├── firebase.json                        # Firebase rules & emulator configuration
├── vercel.json                          # Daily Vercel Cron configuration (0 0 * * *)
├── railway.json                         # Railway RAILPACK build/start & restart policy
├── eslint.config.mjs                    # ESLint 9 config (@/ alias & unused-imports rules)
├── jest.config.js                       # Web Jest test & coverage configuration
├── playwright.config.ts                 # Playwright E2E configuration
├── tailwind.config.ts                   # SDCA palette & DaisyUI theme configuration
├── tsconfig.json                        # TypeScript compiler options
├── AGENTS.md & GEMINI.md                # AI engineering & workspace security guidelines
└── package.json                         # Project dependencies and script runner
```

---

## 📄 License & Attribution

This project is proprietary software engineered for **St. Dominic College of Asia (SDCA)**.  
*© 2026 Klir Smart Flush Engineering Team. All rights reserved.*
