
# ANEXA Signal

**Real-time Internet & Network Intelligence Dashboard**

ANEXA Signal is a web-based dashboard designed to monitor network connectivity, measure HTTP response time, inspect browser network information, and perform backend connection diagnostics.

## Features

- **Overview:** Central dashboard for network measurements.
- **Internet Monitor:** Periodic backend connectivity monitoring.
- **Network Performance:** Latency, download and upload measurements with trend charts.
- **Network Information:** Browser-provided connection information.
- **Connection Diagnostics:** Backend connectivity and API response checks.
- **Monitoring History:** Session-based measurement and diagnostic records.

## Technology Stack

- React
- Vite
- JavaScript
- CSS
- Node.js
- Express
- Vitest
- React Testing Library

## Installation

Clone the repository:

```bash
git clone https://github.com/chakrabortyanit10-prog/anexa-signal.git
cd anexa-signal
```

Install dependencies:

```bash
npm install
```

## Run the Application

Start the backend in the first terminal:

```bash
node server/server.js
```

Start the frontend in a second terminal:

```bash
npm run dev
```

Open the local URL provided by Vite, normally:

`http://localhost:5173`

## Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Start frontend development server |
| `node server/server.js` | Start backend server |
| `npm run test -- --run` | Run tests |
| `npm run lint` | Run ESLint |
| `npm run build` | Create production build |
| `npm run preview` | Preview production build |

## Backend API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/network/ping` | Backend connectivity check |
| GET | `/api/network/download-test` | Download test payload |
| POST | `/api/network/upload-test` | Upload test payload |

## Measurement Scope

- Latency represents HTTP endpoint response time, not ICMP ping.
- Download and upload measurements represent throughput between the browser and the configured backend test server. They are not verified ISP internet speeds.
- Network Information API values are browser-provided estimates and depend on browser support.
- Monitoring history is stored in memory and resets when the application session restarts.

## Production Build

```bash
npm run build
```

The frontend production files are generated in the `dist/` directory.

The Express backend requires separate deployment and production API configuration.

## Repository

https://github.com/chakrabortyanit10-prog/anexa-signal
