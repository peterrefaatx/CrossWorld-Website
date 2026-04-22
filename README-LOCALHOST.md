# Running CrossWorld Website Locally

## Quick Start

### Windows Users
Simply double-click `run-localhost.bat` file in the root directory.

This will:
1. Start the backend server on http://localhost:5000
2. Start the frontend server (Vite will show the URL in the terminal)
3. Open two separate terminal windows for each server

### Mac/Linux Users
Run the shell script:
```bash
chmod +x run-localhost.sh  # Make it executable (first time only)
./run-localhost.sh
```

## Manual Start

If you prefer to start servers manually:

### Backend Server
```bash
cd backend
npm run dev
```
Backend will run on: http://localhost:5000

### Frontend Server
```bash
npm run dev
```
Frontend will run on the URL shown in terminal (usually http://localhost:5173)

## Stopping Servers

### Windows
- Close the terminal windows, or press `Ctrl+C` in each window

### Mac/Linux
- Press `Ctrl+C` in the terminal running the script

## Troubleshooting

### Port Already in Use
If you get an error that the port is already in use:
1. Close any running instances of the servers
2. Check for processes using the ports:
   - Windows: `netstat -ano | findstr :5000` or `netstat -ano | findstr :5173`
   - Mac/Linux: `lsof -i :5000` or `lsof -i :5173`
3. Kill the process if needed

### Dependencies Not Installed
If you get module not found errors:
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
```

## Environment Variables

Make sure you have the required `.env` files:
- `backend/.env` - Backend environment variables
- `.env` or `.env.local` - Frontend environment variables (if needed)

Check `.env.example` files for required variables.
