# Google Maps Navigation App

A Next.js application that displays a Google Map with a custom drawing overlay and walking navigation to a pinned location. The entire solution is containerized with Docker for easy local testing.

## Features

- 🗺️ **Google Maps Integration**: Embedded Google Maps with full zoom and pan controls
- 🎨 **Custom Drawing Overlay**: A custom star-shaped polygon overlay that maintains position relative to map coordinates
- 📍 **Pinned Location**: Destination marker configured via environment variables
- 🚶 **Walking Navigation**: Walking directions from your current location (or default) to the pinned location
- 🔍 **Smooth Zoom**: Seamless zoom in/out functionality that works with the overlay and navigation route
- 🐳 **Docker Support**: Complete Docker configuration for easy deployment

## Prerequisites

- Node.js 20+ (for local development)
- Docker and Docker Compose (for containerized deployment)
- Google Maps API Key with the following APIs enabled:
  - Maps JavaScript API
  - Directions API

## Getting Started

### 1. Get a Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - Maps JavaScript API
   - Directions API
4. Create credentials (API Key)
5. (Optional) Restrict the API key to your domain for security

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your values:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
NEXT_PUBLIC_PIN_LAT=16.0614
NEXT_PUBLIC_PIN_LONG=108.2278
```

> **Note:** Default pinned location is set to Cầu Rồng (Dragon Bridge), Đà Nẵng, Việt Nam.

### 3. Run with Docker (Recommended)

The easiest way to run the application:

```bash
docker compose up --build
```

> **Note**: If you're using Docker Compose V1 (older versions), use `docker-compose` (with hyphen) instead of `docker compose` (with space).

The application will be available at `http://localhost:3000`

To stop the application:

```bash
docker compose down
```

### 4. Run Locally (Alternative)

If you prefer to run without Docker:

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

The application will be available at `http://localhost:3000`

## Project Structure

```
.
├── app/
│   ├── layout.tsx          # Root layout component
│   ├── page.tsx            # Main page component
│   └── globals.css         # Global styles
├── components/
│   └── GoogleMap.tsx       # Main map component with all features
├── Dockerfile              # Docker configuration
├── docker-compose.yml      # Docker Compose configuration
├── .env.example            # Example environment variables
├── next.config.js          # Next.js configuration
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
└── README.md               # This file
```

## Technical Approach

### Architecture

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript for type safety
- **Maps Library**: `@react-google-maps/api` for React integration
- **Styling**: Inline styles for simplicity (can be easily migrated to CSS modules or Tailwind)

### Key Components

1. **GoogleMap Component** (`components/GoogleMap.tsx`):

   - Handles map initialization and lifecycle
   - Manages user geolocation with fallback to default location
   - Calculates and displays walking directions
   - Renders custom overlay that maintains position on zoom
   - Provides error handling for missing API keys and geolocation

2. **CustomOverlay Component**:

   - Creates a star-shaped polygon pattern
   - Uses `Polyline` and `Circle` components from Google Maps
   - Maintains position relative to map coordinates during zoom

3. **Walking Directions**:
   - Uses Google Maps Directions Service
   - Travel mode set to `WALKING`
   - Automatically calculates route when both locations are available
   - Displays route as a blue polyline

### Features Implementation

- **Custom Drawing Overlay**: The overlay is created using a combination of `Polyline` and `Circle` components. The path is calculated based on the map center and maintains its geographic position when zooming.

- **Pinned Location**: The destination coordinates are read from environment variables (`NEXT_PUBLIC_PIN_LAT` and `NEXT_PUBLIC_PIN_LONG`) and displayed as a red marker.

- **Walking Navigation**: The app requests the user's current location via the browser's Geolocation API. If unavailable, it falls back to a default location (San Francisco). The Directions API is then used to calculate and display the walking route.

- **Smooth Zoom**: The map uses Google Maps' built-in zoom controls and scroll wheel support. The overlay and navigation route automatically adjust to maintain their positions during zoom operations.

- **Docker Setup**: The Dockerfile uses a multi-stage build for optimization. The `standalone` output mode in Next.js creates a minimal production build. Docker Compose handles environment variable injection.

## Environment Variables

| Variable                          | Description                      | Required |
| --------------------------------- | -------------------------------- | -------- |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Your Google Maps API key         | Yes      |
| `NEXT_PUBLIC_PIN_LAT`             | Latitude of the destination pin  | Yes      |
| `NEXT_PUBLIC_PIN_LONG`            | Longitude of the destination pin | Yes      |

## Error Handling

The application handles several error cases:

- Missing Google Maps API key: Shows an error message
- Missing pinned location coordinates: Shows an error message
- Geolocation unavailable: Falls back to default location (San Francisco)
- Directions API failure: Shows an error message in the UI

## Browser Compatibility

- Modern browsers with Geolocation API support
- Chrome, Firefox, Safari, Edge (latest versions)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### TypeScript

The project uses strict TypeScript configuration for type safety. All components are fully typed.

## Troubleshooting

### Map not loading

- Verify your Google Maps API key is correct
- Ensure Maps JavaScript API is enabled in Google Cloud Console
- Check browser console for API errors

### Directions not showing / REQUEST_DENIED error

- **Enable Directions API**: Go to [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Library → Search "Directions API" → Enable
- **Enable Billing**: Directions API requires billing to be enabled (even for free tier)
- **Check API Key Permissions**: Ensure your API key has access to Directions API
- **Check Restrictions**: If API key is restricted, ensure it allows requests from your domain/IP
- Verify that both current location and pinned location are set correctly

### Docker build fails

- Ensure Docker is running
- Check that all files are present
- Verify Node.js version compatibility

### `docker-compose: command not found`

If you see this error, you're likely using Docker Compose V2 which uses `docker compose` (with space) instead of `docker-compose` (with hyphen). Try:

```bash
docker compose up --build
```

Alternatively, you can install the standalone `docker-compose` command, or use Docker Desktop which includes it.

## License

This project is created for evaluation purposes.
