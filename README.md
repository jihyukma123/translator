# Live Translator

Real-time English → Korean speech translator using OpenAI's `gpt-realtime-translate`. Cross-platform Electron app (macOS / Windows).

## Setup

```bash
npm install
npm run dev
```

On first launch, paste your OpenAI API key. It's encrypted via OS-native secure storage (Keychain on macOS, DPAPI on Windows) and stored in the user data directory.

## Build

```bash
npm run build:mac    # .dmg (arm64 + x64)
npm run build:win    # .exe installer (x64)
npm run build:all    # both
```

Built artifacts are written to `release/`. Builds are not code-signed; users will see an unsigned-app warning on first launch.

## macOS distribution

- A `.dmg` built from this repo is currently unsigned unless you provide an Apple `Developer ID Application` certificate on the build machine.
- Unsigned or ad-hoc signed builds are not reliable for distribution to other Macs. In particular, microphone permission prompts may fail or behave inconsistently even though `NSMicrophoneUsageDescription` is present.
- For another Mac to install and run this app normally, ship a `Developer ID` signed build and notarize it with Apple.

## How it works

- Renderer captures microphone audio via `getUserMedia` and an `AudioWorklet` that downsamples to 24 kHz mono PCM16.
- PCM chunks are base64-encoded and forwarded to the main process over IPC.
- Main process holds a single WebSocket to `wss://api.openai.com/v1/realtime/translations?model=gpt-realtime-translate` and streams `session.input_audio_buffer.append` events.
- If source-text display is enabled, the session also requests `gpt-realtime-whisper` transcription for English source text. When it is disabled, only the translated Korean output is shown to reduce extra transcription cost.

## Notes

- The microphone feed uses the browser's built-in echo cancellation, noise suppression, and automatic gain control.
- macOS requires microphone permission; the entitlement plus `NSMicrophoneUsageDescription` are configured for packaged builds.
