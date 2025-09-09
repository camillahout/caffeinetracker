Caffeine Tracker

Simple static web app to log coffee beverages and track daily caffeine intake.

Drinks included:
- Espresso — 60 mg
- Americano — 150 mg
- Cappuccino — 80 mg

Features:
- Click buttons to log drinks.
- Visual progress bar toward 400 mg daily limit (color changes as you approach/exceed).
- RESET button clears the day's log.
- Persists to localStorage.

How to run:
1. Open `index.html` directly in a browser, or serve the folder and open `http://localhost:8000`.

To serve with Python 3:

```bash
cd /Users/camillahoutved/Documents/test2
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser.

Notes:
- This is a minimal static app with no backend. It stores data in the browser's localStorage.
