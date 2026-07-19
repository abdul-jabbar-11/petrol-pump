# Petrol Pump Management System

A simple desktop-style web app to manage:
- Fuel stock (Petrol & Diesel tanks)
- Sales entry (by litres or by rupees)
- Purchase entry (fuel received from supplier)
- Shift management (Morning/Evening/Night workers)
- Daily report (revenue, litres sold, remaining stock)

Data is saved in your browser's local storage, so it persists between refreshes
on the same computer/browser.

## How to run in VS Code

1. Open this folder in VS Code.
2. Open the built-in terminal (Terminal > New Terminal).
3. Install dependencies:
   ```
   npm install
   ```
4. Start the app:
   ```
   npm run dev
   ```
5. Open the link shown in the terminal (usually `http://localhost:5173`) in your browser.

## Notes
- Requires Node.js installed (v18 or newer recommended). Check with `node -v`.
- To stop the server, press `Ctrl + C` in the terminal.
- Data is stored per-browser (localStorage). If you need multiple computers to
  share the same data (e.g. owner + attendant on different machines), we'll
  need to add a proper backend/database — let me know when you're ready for that.
