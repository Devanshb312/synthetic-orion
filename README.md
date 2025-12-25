# Video Upload & Streaming Application

A full-stack application for uploading, processing (sensitivity analysis), and streaming videos.

## Features
- **Video Upload**: Secure upload with progress tracking.
- **Sensitivity Analysis**: Automated content screening (simulated).
- **Streaming**: Range-request based video playback.
- **RBAC**: Multi-tenant access control (Viewer, Editor, Admin).
- **Real-time**: Socket.io updates for processing status.

## Tech Stack
- **Backend**: Node.js, Express, MongoDB, Socket.io
- **Frontend**: React, Vite, TailwindCSS

## Setup
1. `cd server` && `npm install`
2. `cd client` && `npm install`
3. Create `.env` in server with `MONGO_URI` and `JWT_SECRET`.
4. Run server: `npm run dev`
5. Run client: `npm run dev`
