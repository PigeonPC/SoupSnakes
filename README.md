# SoupSnakes 🐤

A private shared mobile app for organizing notes, checklists,
ideas and plans.

Developed as an exam project for the Mobile Development
(React Native) at EK, autumn 2026.

## Features

- Firebase Authentication and shared access
- Create, edit and delete notes
- Interactive checklists
- Tag management, search and filtering
- Real-time synchronization
- Note creation and modification information

## Technologies

- React Native & Expo
- JavaScript
- React Navigation
- Firebase Authentication
- Cloud Firestore
- React Native SVG & Lucide

## Getting started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npx expo start --tunnel
```

Open the app using Expo Go on an Android device.

Access requires an authorized SoupSnakes user account.

## Documentation

- [Requirements](docs/REQUIREMENTS.md)
- [Data model](docs/DATA_MODEL.md)
- [Firestore Security Rules](firestore.rules)

## Future development

Calendar, map, photo albums, favorites and image attachments
are planned extensions and are not implemented in the current version.
