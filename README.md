# Leaderboard Micro Frontend (MFE)

Standalone leaderboard application that displays race results in real-time.

## Features

- 🏆 Real-time leaderboard display
- 🔄 Auto-refresh every 30 seconds (configurable)
- 📱 Responsive design
- 🎨 Podium highlighting (gold, silver, bronze)
- ⚙️ Configurable via environment variables

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   
   Copy `.env.example` to `.env` and update the values:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env`:
   ```env
   REACT_APP_API_BASE=https://api.mypacetracker.com
   REACT_APP_ORG_ID=your-actual-org-id
   REACT_APP_REFRESH_INTERVAL=30000
   ```

3. **Development mode:**
   ```bash
   npm start
   ```
   Runs on http://localhost:3000

4. **Build for production:**
   ```bash
   npm run build
   ```

5. **Run production server (port 7705):**
   ```bash
   npm run server
   ```
   Runs on http://localhost:7705

## Usage

Access the leaderboard by providing an event ID in the URL:

```
http://localhost:7705?eventId=YOUR_EVENT_ID
```

Example:
```
http://localhost:7705?eventId=BPHM2025
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_API_BASE` | Backend API URL | `https://api.mypacetracker.com` |
| `REACT_APP_ORG_ID` | Organization ID | `default-org-id` |
| `REACT_APP_REFRESH_INTERVAL` | Auto-refresh interval (ms) | `30000` (30s) |
| `REACT_APP_TITLE` | Application title | `Race Leaderboard` |

### Deploy to Production

1. Build the application:
   ```bash
   npm run build
   ```

2. Deploy the `build` folder and `server.js` to your server

3. Run with PM2 or similar:
   ```bash
   pm2 start server.js --name leaderboard-mfe
   ```

## API Integration

The application connects to the same backend API as the main application:
- `POST /race/categories` - Fetch event categories
- `POST /public/leaderboard/{eventId}` - Fetch leaderboard data

All requests include the `OrgId` header from configuration.

## Architecture

- **Framework**: React 18
- **Server**: Express.js on port 7705
- **Styling**: Pure CSS (no dependencies)
- **Auto-refresh**: Built-in polling mechanism

## License

Private - MyPaceTracker
