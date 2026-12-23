# Notification Studio

Write a message once, preview it, and pair it with the product feature it belongs to. Notification Studio is a clickable prototype for managing email, SMS and in-app notifications in one place.

**[Try the live prototype](https://margahernandez.github.io/notification-studio/)**

## What you can do

- **Create notifications.** Pick a channel and a template, then link them to a feature like Payments or Security.
- **Write templates.** Type `{{` to insert a variable like First Name or Amount, and watch the preview update as you write.
- **Reuse the small pieces.** Keep variables, email headers and email footers in the Library, or import variables from a CSV file.
- **Switch between companies.** Each one has its own templates, library, logo, and date and currency formats.

## A quick tour

1. Open **Templates** and choose **Payment received** to see a finished email.
2. Start a **New template** and type `{{` in the body to add a variable.
3. Choose **Create new notification** to pair a template with a feature.
4. Switch to **Acme Lending** in the company menu to see how it looks before anything is set up.

## Good to know

This is a prototype, so it doesn't send real messages. All companies, people and messages are sample data. Your changes stay in the open tab and reset when you reload.

## Run it yourself

It's plain HTML, CSS and JavaScript, with nothing to install or build. Download the repo and open `index.html` in your browser. Fonts and icons load from Google Fonts, so you'll need to be online.

| File | What it holds |
| --- | --- |
| `index.html` | Page shell |
| `app.css` | Design tokens and styles |
| `data.js` | Sample data |
| `core.js` | Navigation, menus, dialogs, previews |
| `views1.js` | Home and notifications |
| `views2.js` | Templates |
| `views3.js` | Library and settings |
