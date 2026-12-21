# 1. Use React Native with Expo for the mobile app

**Status:** Accepted

**Date:** 2026-12-20

## Context

The app must run on iPhone and Android (NFR-9), and a web version may follow later. It is built by one developer during a short schedule. Testing must be easy on a real phone without a Mac, since development happens on Windows.

## Options considered

1. **Native apps** (Swift for iOS, Kotlin for Android): best platform fit, but two codebases, and iOS builds need a Mac.
2. **Flutter:** one codebase, but uses Dart, a new language with a smaller ecosystem for this kind of app.
3. **React Native with Expo:** one codebase in TypeScript, runs on a real iPhone through Expo Go without a Mac, with ready-made libraries for maps, location, notifications and storage. Can also build for the web later.

## Decision

Use React Native with Expo, written in TypeScript, with Expo Router for navigation.

## Consequences

- One codebase serves iPhone, Android and later the web.
- The app can be tested on a real phone from a Windows laptop.
- Some advanced native features may need a development build instead of Expo Go later.
- TypeScript catches many errors before the app runs.
