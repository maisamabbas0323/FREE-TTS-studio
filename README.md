# FREE-TTS studio

> A high-performance, browser-based Text-to-Speech studio powered by OpenRouter.

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.0-61dafb?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646cff?logo=vite)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)

---

## Overview

**FREE-TTS studio** is a professional client-side web application for generating natural, high-fidelity speech from text scripts. Built with React, TypeScript, and Tailwind CSS, it connects directly to OpenRouter's Text-to-Speech API endpoints—including models such as `hexgrad/kokoro-82m` and `deepgram/flux-tts:free`.

The application features a structured manuscript editor with granular voice adjustment controls (pronunciation, emphasis, pauses, segment tempo, custom delivery guidelines), structured narrator modes, adaptive script chunking for long texts, real-time request payload inspection, and an audio export engine.

---

## Table of Contents

- [Preview](#preview)
- [About](#about)
- [Features](#features)
- [Narrator Modes](#narrator-modes)
- [Advanced Voice Controls](#advanced-voice-controls)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [API Configuration](#api-configuration)
- [Configuration Security](#configuration-security)
- [Usage](#usage)
- [Responsive Design](#responsive-design)
- [Accessibility](#accessibility)
- [Local Data](#local-data)
- [Environment Variables](#environment-variables)
- [Development & Code Quality](#development--code-quality)
- [Contributing](#contributing)
- [Pull Request Guidelines](#pull-request-guidelines)
- [Issue Guidelines](#issue-guidelines)
- [Roadmap](#roadmap)
- [License](#license)
- [Credits](#credits)

---

## Preview

| View | Screenshot |
| --- | --- |
| **Main Studio Editor** | `docs/screenshots/studio.png` |
| **Synthesis & Audio Player** | `docs/screenshots/synthesis.png` |
| **API Configuration** | `docs/screenshots/api.png` |
| **Mobile & Responsive** | `docs/screenshots/mobile.png` |

---

## About

### Purpose

Generating expressive, natural voiceovers often requires complex command-line pipelines or expensive subscription products. **FREE-TTS studio** brings voice synthesis directly into a clean browser interface without requiring server-side backend databases or persistent user tracking.

### Problems Solved

1. **Complex API Payloads**: Handles voice mappings, formatting, instructions, and parameters seamlessly behind a clean graphical user interface.
2. **Long Manuscript Limits**: Automatically splits manuscripts exceeding model limits into natural sentence/paragraph chunks and concatenates the resulting audio streams.
3. **Non-Destructive Manuscript Editing**: Allows users to attach phonetic, emphasis, pause, and tempo adjustments to specific text ranges while keeping the underlying manuscript clean.
4. **No Server Requirement**: Operates entirely in the browser using client-side API requests and local storage.

### Target Audience

- Content creators, podcasters, and audiobook producers.
- Developers testing OpenRouter TTS models (`hexgrad/kokoro-82m`, `deepgram/flux-tts`).
- Educators and accessibility specialists producing spoken audio materials.

---

## Features

### Core Synthesis
- **Text-to-Speech Generation**: Converts text scripts up to 50,000 characters into natural audio tracks.
- **Adaptive Manuscript Chunking**: Automatically divides long scripts into 800-character boundary-aware segments to prevent HTTP 413 (Payload Too Large) errors, recursively retrying with smaller sub-chunks if needed.
- **Multiple Model & Speaker Support**: Supports OpenRouter TTS providers, including `hexgrad/kokoro-82m` (with 10 distinct voices) and `deepgram/flux-tts:free` (10 free English voices).
- **Multi-Language Support**: Configurable language and accent directives (English US/UK, Spanish, French, Japanese, Chinese).

### Studio & Voice Controls
- **Narrator Modes**: 7 delivery profiles (Standard, Storytelling, Documentary, News Broadcast, Commercial, Audiobook, Conversational).
- **Granular Text Range Adjustments**:
  - **Phonetic Pronunciation**: Override word pronunciation with custom phonetic spellings.
  - **Vocal Emphasis**: Apply light, medium, or strong stress to selected phrases.
  - **Breath Pauses**: Insert pre- or post-segment breath pauses (in seconds).
  - **Segment Tempo**: Adjust speaking rate for specific text highlights.
  - **Custom Voice Guidelines**: Attach segment-specific delivery instructions.
- **Tempo Control**: Global speed multiplier (0.5x to 2.0x).
- **Format & Quality Selection**: Export options for MP3, WAV, and PCM with configurable sample rates (24000 Hz, 16000 Hz).

### Audio & Session Management
- **Integrated Audio Player**: Web Audio API playback with speed controls, progress scrubbing, and metadata overlays.
- **Format Re-encoding**: Convert generated tracks into different output formats (MP3, WAV, WebM audio).
- **Local Generation History**: Log past generations locally with parameters, duration, file size, and timestamp.
- **Draft Auto-save**: Automatically preserves the manuscript text across browser sessions.
- **Request Payload Inspector**: Real-time modal displaying the exact JSON payload sent to OpenRouter.

---

## Narrator Modes

Narrator modes apply curated delivery instructions to the TTS request without polluting the raw manuscript text.

| Mode | Delivery Characteristics |
| --- | --- |
| **Standard (Neutral)** | Balanced, clean, unaccented delivery. |
| **Storytelling** | Engaging rhythm, expressive character dynamics, dramatic cadence. |
| **Documentary** | Measured, clear, objective, authoritative tone. |
| **News Broadcast** | Crisp, articulate, fast-paced journalism style. |
| **Commercial** | Enthusiastic, warm, persuasive energy. |
| **Audiobook** | Rich, immersive literary narration with smooth pacing. |
| **Conversational** | Natural, casual, friendly tone. |

### Configuration Mapping Example

```text
Manuscript Input
  ↓
Narrator Mode: "storytelling"
  ↓
Voice: "af_heart"
  ↓
Compiled Request Body:
{
  "model": "hexgrad/kokoro-82m",
  "input": "Once upon a time in a distant realm...",
  "voice": "af_heart",
  "response_format": "mp3",
  "instructions": "Narrator Profile: Deliver with engaging storytelling rhythm, expressive character dynamics, and dramatic narrative cadence."
}
```

---

## Advanced Voice Controls

The studio separates visual manuscript editing from API directive assembly. Users highlight a text segment to apply non-destructive adjustments:

- **Phonetic Pronunciation**: Pass custom phonetic spellings for names or technical terms.
- **Vocal Emphasis**: Apply `light`, `medium`, or `strong` emphasis directives to key phrases.
- **Breath Pauses**: Specify pre- or post-segment silence in seconds.
- **Segment Tempo**: Override speaking pace for specific sentences.
- **Custom Guidelines**: Attach contextual direction (e.g., *"whisper softly"* or *"read with urgency"*).

Adjustments are stored as character-offset ranges (`startChar`, `endChar`) and compiled into the `instructions` parameter prior to dispatch.

---

## Technology Stack

| Technology | Purpose |
| --- | --- |
| **React 19** | User interface framework |
| **TypeScript 5.8** | Static type safety and data models |
| **Vite 6.2** | Build tool and local development server |
| **Tailwind CSS 4.1** | Utility-first styling and layout system |
| **Lucide React** | Consistent iconography |
| **Motion** | Fluid UI state transitions |
| **OpenRouter API** | External Text-to-Speech synthesis service |
| **Web Storage API** | Local browser persistence (`localStorage`) |

---

## Architecture

```mermaid
flowchart TD
    UI[React 19 User Interface] --> STATE[App State & Local Hooks]
    STATE --> EDITOR[Text Editor & Adjustments]
    STATE --> CONFIG[TTS Configuration Builder]
    
    CONFIG --> BUILDER[Request Builder Service]
    BUILDER --> SERVICE[OpenRouter TTS Service]
    
    SERVICE -->|Adaptive Chunking| CHUNKER[Text Chunking Engine]
    CHUNKER -->|HTTP POST /audio/speech| API[OpenRouter API Endpoint]
    API -->|Audio Binary Stream| CHUNKER
    
    CHUNKER -->|Concatenated Blob| PLAYER[Web Audio Player]
    STATE -->|Persist Credentials & History| STORAGE[Browser LocalStorage]
```

### Flow Explanation

1. **User Input**: The user drafts text and applies non-destructive range adjustments in the editor.
2. **Request Compilation**: `buildTTSRequest` validates voice compatibility, compiles segment directives, and formats the OpenRouter JSON body.
3. **Adaptive Service Layer**: `OpenRouterTTSService` evaluates script length. If the manuscript exceeds single-request payload limits, `splitTextIntoChunks` divides the text into boundary-aware segments.
4. **Synthesis & Concatenation**: Segments are fetched sequentially. If an HTTP 413 error occurs, the engine dynamically subdivides the chunk and retries. Returned binary audio buffers are merged into a single `Blob`.
5. **Playback & Local Storage**: The output URL is passed to the audio player, and request metadata is logged into `localStorage`.

---

## Project Structure

```text
src/
├── components/
│   ├── audio/
│   │   └── AudioPlayer.tsx          # Web Audio player with scrubbing & controls
│   ├── configuration/
│   │   └── ConfigPanel.tsx          # Model, voice, and narrator mode controls
│   ├── editor/
│   │   └── TextEditor.tsx           # Manuscript editor with text adjustment toolbar
│   ├── inspector/
│   │   └── RequestInspector.tsx     # JSON payload inspection modal
│   ├── layout/
│   │   └── Navbar.tsx               # Floating desktop & mobile navigation
│   └── ui/
│       └── Toast.tsx                # Toast notification system
├── hooks/
│   └── useLocalStorage.ts           # Type-safe localStorage hook
├── lib/
│   └── audioEncoder.ts              # Client-side audio format re-encoder
├── pages/
│   ├── ApiConfiguration.tsx         # OpenRouter API key management & test interface
│   ├── GeneratedAudio.tsx           # Audio track library and format exporter
│   ├── History.tsx                  # Historical generation logs & search
│   ├── Settings.tsx                 # App preferences & storage management
│   └── Studio.tsx                   # Main studio workstation
├── services/
│   └── openrouter/
│       ├── capabilities.ts          # Supported models, voices, and metadata
│       ├── openrouterTTS.ts         # API service & adaptive chunking engine
│       └── requestBuilder.ts        # Directive compiler & payload builder
├── utils/
│   └── humanizer.ts                 # Label formatting utilities
├── App.tsx                          # Core application state & tab router
├── index.css                        # Tailwind CSS entry point
├── main.tsx                         # React root entry point
└── types.ts                         # Global TypeScript interfaces & types
```

---

## Installation

### Prerequisites

- **Node.js**: Version 18.0.0 or higher
- **Package Manager**: `npm` (v9+) or `yarn` / `pnpm`
- **Browser**: Modern Chromium, Firefox, or Safari browser with Web Audio support

### Clone & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/maisamabbas0323/FREE-TTS-studio.git
   cd FREE-TTS-studio
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```
   The application will run at `http://localhost:3000`.

4. **Build for production**:
   ```bash
   npm run build
   ```

5. **Preview production build**:
   ```bash
   npm run preview
   ```

6. **Type check and lint**:
   ```bash
   npm run lint
   ```

---

## API Configuration

**FREE-TTS studio** uses a UI-based API configuration system. No environment variables are required for standard browser usage.

### Step-by-Step Setup

1. Visit [OpenRouter](https://openrouter.ai/) and log in or create an account.
2. Navigate to [OpenRouter API Keys](https://openrouter.ai/keys) and generate a new API key.
3. Open the application and select the **API** tab from the navigation bar.
4. Enter your API key into the input field and click **Save Configuration**.
5. Click **Test Key Connection** to verify key validity.
6. Return to the **Studio** tab, select your preferred model (e.g., `hexgrad/kokoro-82m` or `deepgram/flux-tts:free`), and begin synthesizing speech.

Refer to the official [OpenRouter Documentation](https://openrouter.ai/docs) for information on pricing, rate limits, and model specifications.

---

## Configuration Security

- **Local Persistence**: API keys are stored exclusively in your browser's `localStorage` under the key `tts_api_config`.
- **Client-Side Storage Risks**: Data saved in `localStorage` is accessible to scripts running on the same origin. Do not run untrusted scripts in the same domain context.
- **Source Code Safety**: Never hardcode API keys into source code or commit credentials to version control repositories.
- **Key Rotation**: If you suspect your API key has been exposed, revoke it immediately via the [OpenRouter Key Management](https://openrouter.ai/keys) page.

---

## Usage Guide

1. **Configure API Key**: Enter and verify your OpenRouter API key in the **API** tab.
2. **Compose Manuscript**: Type or paste your script into the manuscript editor in the **Studio** tab.
3. **Apply Voice Adjustments (Optional)**: Highlight specific text in the editor to open the adjustment popup. Specify phonetic pronunciation, emphasis level, breath pauses, or segment tempo.
4. **Select Model & Voice**: Choose a synthesis model and select a voice speaker from the configuration panel.
5. **Set Narrator Mode**: Choose a delivery profile (e.g., *Storytelling*, *Documentary*, *Audiobook*).
6. **Configure Output**: Select your desired format (MP3, WAV) and playback speed.
7. **Inspect Payload (Optional)**: Click **Inspect Request** to review the compiled JSON payload.
8. **Generate Speech**: Click **Generate Speech**. For long manuscripts, the progress indicator will display chunk processing status.
9. **Playback & Export**: Listen to the generated track using the audio player or visit the **Audio** tab to re-encode and download files.

---

## Responsive Design

The interface adapts across mobile, tablet, laptop, and desktop viewports:

- **Desktop (1024px+)**: Dual-column studio layout with side-by-side editor and configuration panel, fixed floating vertical navigation, and persistent bottom audio bar.
- **Tablet (768px - 1023px)**: Stacked single-column workstation layout with collapsible configuration accordions.
- **Mobile (< 768px)**: Optimized touch targets (minimum 44px), bottom floating navigation bar, compact editor controls, and responsive modal dialogs.

---

## Accessibility

- **Keyboard Navigation**: Native focus rings and keyboard-accessible buttons (`Tab`, `Space`, `Enter`).
- **Semantic HTML**: Structural landmarks (`<nav>`, `<main>`, `<header>`, `<section>`).
- **Contrast Ratios**: Dark theme palette adhering to WCAG AA contrast standards.
- **Reduced Motion**: Respects system `prefers-reduced-motion` settings.

---

## Local Data Storage

All user configuration and history data remains local to your browser:

| Key | Contents |
| --- | --- |
| `tts_api_config` | Saved API key and selected default model |
| `tts_settings` | Theme preferences, default speed, auto-play settings |
| `tts_history` | Log of past generations (metadata, settings, timestamps) |
| `tts_draft` | Auto-saved manuscript draft text |
| `tts_adjustments` | Non-destructive text range adjustments |

*No manuscript data, credentials, or generated audio files are transmitted to external servers other than OpenRouter's official API endpoint.*

---

## Environment Variables

No environment variables are required for end-user operation. The application configures API keys dynamically through the browser UI.

If you are deploying a custom fork with pre-configured build parameters, copy `.env.example` to `.env`:

```env
# .env.example
# Optional build-time environment flags
```

---

## Development & Code Quality

### Code Quality Standards

- **Strict TypeScript**: Type safety enforced across services, data models, and component props (`tsc --noEmit`).
- **Modular Component Design**: Single-responsibility components organized by domain (`audio`, `configuration`, `editor`, `inspector`, `layout`).
- **Error Boundaries & Safety**: Defensive null checks, response body parsing, and fallback model configurations.

### Running Development Commands

```bash
# Start development server
npm run dev

# Run TypeScript compilation check
npm run lint

# Create production bundle
npm run build
```

---

## Contributing

Contributions are welcome. Please follow these steps to contribute:

1. **Fork the repository**: Click the Fork button on GitHub.
2. **Create a feature branch**:
   ```bash
   git checkout -b feature/my-new-feature
   ```
3. **Commit your changes**:
   ```bash
   git commit -m "feat: add support for custom audio sample rates"
   ```
4. **Run quality checks**:
   ```bash
   npm run lint
   npm run build
   ```
5. **Push to your branch**:
   ```bash
   git push origin feature/my-new-feature
   ```
6. **Open a Pull Request**: Describe your changes and reference any related issues.

---

## Pull Request Guidelines

Before submitting a pull request, ensure:

- [ ] Code compiles cleanly with `npm run lint`.
- [ ] Production build succeeds with `npm run build`.
- [ ] No API keys, secrets, or personal credentials are committed.
- [ ] Responsive behavior has been verified on desktop and mobile viewports.
- [ ] Documentation has been updated for modified features or configuration flags.

---

## Issue Guidelines

When opening a bug report, please include:

- **Browser & Version**: (e.g., Chrome 122, Firefox 123)
- **Operating System**: (e.g., macOS Sonoma, Windows 11, Ubuntu 22.04)
- **Selected Model & Voice**: (e.g., `hexgrad/kokoro-82m` - `af_heart`)
- **Steps to Reproduce**: Detailed list of steps leading to the error.
- **Expected vs. Actual Behavior**: Description of what should happen versus what occurred.
- **Console Errors**: Relevant error logs from Browser Developer Tools.

*Never post API keys or sensitive credentials in issue descriptions.*

---

## Roadmap

- [ ] **Batch Manuscript Queue**: Support multi-file script queue processing.
- [ ] **SSML Export**: Export manuscripts with standard SSML markup tags.
- [ ] **Visual Waveform Editor**: Interactive audio waveform visualization with region editing.
- [ ] **Additional TTS Providers**: Integrations for additional OpenRouter audio models as they are released.

---

## License

This project is licensed under the **Apache License 2.0**. See the [LICENSE](LICENSE) file for details.

---

## Credits

- [React](https://react.dev/) - UI framework
- [Vite](https://vite.dev/) - Build tool
- [OpenRouter](https://openrouter.ai/) - AI model API platform
- [Lucide Icons](https://lucide.dev/) - Icon set
- [Tailwind CSS](https://tailwindcss.com/) - Utility CSS framework
- [Motion](https://motion.dev/) - Animation library

---

## Repository Links

- **Repository**: `<your-github-repository-url>`

