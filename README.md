# Digital Applauding

A simple web app for live audience feedback during event sessions. Pick an
event and a session, then tap one of four applause buttons:

| Button | Value |
| ------ | ----- |
| Strongly Disagree | -5 |
| Disagree | -1 |
| Agree | +1 |
| Strongly Agree | +5 |

Every tap is stored in Azure SQL with a UTC timestamp, so you can track how
the audience felt throughout a session.

## Tech stack
- Node.js + Express (backend + JSON API)
- Plain HTML/CSS/JS frontend (served from `public/`)
- Azure SQL Database

## Project layout
```
server.js            Express server + API endpoints
db.js                Azure SQL connection pool
scripts/init-db.js   Creates tables + sample data
sql/schema.sql       Database schema
public/              Frontend (index.html, styles.css, app.js)
```

## Run locally
1. Copy `.env.example` to `.env` and fill in your Azure SQL details.
2. Install dependencies: `npm install`
3. Create the tables and sample data: `npm run init-db`
4. Start the app: `npm start`
5. Open http://localhost:3000

## API
- `GET  /api/events` - list events
- `GET  /api/events/:eventId/sessions` - sessions for an event
- `POST /api/applause` - body `{ "sessionId": 1, "value": 5 }`
- `GET  /api/sessions/:sessionId/results` - summary + per-minute timeline

## Deploy to Azure
See the deployment steps in the project chat, or use Azure CLI to create an
App Service (Node 20) and an Azure SQL Database, then set the four
`AZURE_SQL_*` values as App Service configuration settings.
