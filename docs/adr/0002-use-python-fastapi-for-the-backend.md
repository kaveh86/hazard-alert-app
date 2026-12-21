# 2. Use Python with FastAPI for the backend

**Status:** Accepted

**Date:** 2026-12-20

## Context

The app needs a small backend to combine data from several public sources, compute the address scores, cache results, and keep any API keys out of the app (see [architecture.md](../architecture.md)). Most of the work is checking map points against zone data.

## Options considered

1. **Node with TypeScript:** the same language as the mobile app, but fewer mature libraries for geographic data.
2. **Python with FastAPI:** strong libraries for geographic data (for example Shapely), fast to write, automatic API documentation, and built-in data validation.
3. **No backend:** the app calls every source directly. Simpler at first, but it puts the scoring logic in the app, cannot share one NWS request between users (NFR-3), and makes large map downloads on the phone.

## Decision

Use Python with FastAPI for the backend, in the `backend/` folder of the same repository.

## Consequences

- The project uses two languages: TypeScript in the app and Python on the server.
- FastAPI generates interactive API docs at `/docs`, which helps testing and review.
- The backend needs a host; that choice is still open.
- Python's testing tools (pytest) cover the scoring logic (NFR-10).
