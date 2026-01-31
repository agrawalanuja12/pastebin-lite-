# Fix "npm is not recognized"

Node.js (which includes npm) is not installed or not on your PATH. Do this:

## 1. Install Node.js

1. Go to **https://nodejs.org**
2. Download the **LTS** version (e.g. "20.x.x LTS").
3. Run the installer.
4. Accept the defaults; ensure **"Add to PATH"** is checked.
5. Finish the installer and **close all PowerShell/terminal windows**.

## 2. Open a new terminal

Open a **new** PowerShell or Command Prompt (so it picks up the new PATH).

## 3. Verify

```powershell
node -v
npm -v
```

You should see version numbers (e.g. `v20.x.x` and `10.x.x`).

## 4. Install and run the project

```powershell
cd C:\Users\anant\Documents\project1
npm install
npm run dev
```

Then open http://localhost:3000 in your browser.
