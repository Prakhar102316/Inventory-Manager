# Inventory Manager App

This is a small browser-based inventory app for an electrical shop.

## Language used

- `HTML` for the page structure
- `CSS` for the design and mobile-friendly layout
- `JavaScript` for search, stock updates, and saving data in the browser

## Phone-friendly setup

This version is a Progressive Web App, which means:

- It opens normally in any browser
- On supported phones, it can be added to the home screen
- It can open in a more app-like full-screen view
- It can cache the app files for faster loading

## How to run in VS Code

1. Open the `outputs` folder in VS Code.
2. Run it with a local server or Live Server extension in VS Code.
3. Open the app in your phone browser through the server link.
4. Use the browser menu to add it to the home screen.

## What it does

- Search items by name
- Show price and remaining stock
- Add new items or update existing ones
- Increase or decrease stock
- Record a sale and automatically reduce stock
- Save your inventory in the browser automatically

## Beginner explanation

- `index.html` is the main page, like the frame of the app.
- `styles.css` makes the app look nice and work well on small screens.
- `app.js` is the brain of the app. It handles searching, saving items, and showing stock.
- `manifest.json` tells phones that this is an installable web app.
- `service-worker.js` helps the app load faster and work better after it has been opened once.
- `icon.svg` is the app icon that can appear on the home screen.
- The sale form is the new part that subtracts items automatically when you record a sale.
