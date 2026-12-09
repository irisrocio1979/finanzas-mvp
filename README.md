# Finanzas MVP

A secure, offline-first personal finance management application built with React, TypeScript, Vite, Tailwind CSS, and Dexie.js.

## Live Demo

https://finanzas-mvp-mu.vercel.app/

Runs entirely in your browser: sample or personal entries stay on your device (see [Data Persistence](#data-persistence)).


## Key Features

* **Transaction Management:** Streamlined tracking of income and expenses.
* **Standardized Categorization:** Organized transaction classification for better financial insights.
* **Aggregated Balance:** Real-time calculation of cumulative and net balances.
* **Pending Payments:** Management and tracking of upcoming liabilities.
* **Recurring Templates:** Automation tools for repetitive financial entries.
* **Historical Data Analysis:** Visual analytics and trends of past spending habits.
* **Expense Optimization:** Smart identification of potential cost-saving opportunities.
* **Comprehensive Reporting:** Native data exporting to Microsoft Excel (XLSX) and PDF formats.
* **Flexible Backups:** Support for raw JSON backups and secure, client-side encrypted files.
* **Database Restoration:** Seamless recovery of localized application data from backup files.
* **Progressive Web App (PWA):** Installable desktop and mobile application featuring advanced offline caching.

## Tech Stack & Architecture

* **UI Framework:** React
* **Type Safety:** TypeScript
* **Build Tool & Dev Server:** Vite
* **Utility-First Styling:** Tailwind CSS
* **Localized Storage:** Dexie.js (IndexedDB wrapper)
* **Iconography:** Lucide React
* **Data Processing:** XLSX (Excel sheet generation) & jsPDF (PDF reports)
* **Security Layer:** Web Crypto API (Client-side cryptographic operations)
* **PWA Engine:** `vite-plugin-pwa` (Service workers and offline assets management)

## Prerequisites

Ensure you have the following environment baselines met before setting up the application:

* **Node.js:** v22 LTS (Recommended)
* **Package Manager:** npm
* **Client Environment:** Modern web browser with full support for IndexedDB and Web Crypto API.

## Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd finanzas-mvp
   ```

2. **Install project dependencies:**
   ```bash
   npm install
   ```

## Available Scripts

### Development Server
Launches the local runtime environment with Hot Module Replacement (HMR):
```bash
npm run dev
```

### Production Build
Compiles and optimizes asset bundles for production deployment:
```bash
npm run build
```

### Production Preview
Locally serves the compiled production application bundle for testing:
```bash
npm run preview
```

### Distribution Packaging
Bundles the compiled assets into a deployable distribution archive:
```bash
npm run package
```
*Generates a standalone deployment artifact:* `finanzas-mvp.zip`

## Data Persistence

This application prioritizes complete user privacy. 
* **Zero Cloud Reliance:** All financial records are stored exclusively inside the user's browser via **IndexedDB**.
* **Isolated Environment:** There is no external backend server, API telemetry, or remote cloud synchronization layer.
* **User Responsibility:** Data is strictly localized; users are highly encouraged to perform regular manual backups to prevent data loss.

## Security & Cryptography

To ensure maximum financial privacy, exportable secure backups utilize cutting-edge web-safe cryptographic primitives:
* **Encryption Standards:** Secure backups are encrypted client-side using authenticated **AES-256-GCM** encryption.
* **Key Derivation:** Passwords translate into cryptographic keys via **PBKDF2-SHA256**.
* **Runtime Constraints:** The host environment **must** run on `HTTPS` or `localhost` due to Web Crypto API and Service Worker browser security requirements.

## Contributing

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'feat: Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.