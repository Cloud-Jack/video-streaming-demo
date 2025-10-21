# FFmpeg Installation Guide

The Encoding service requires FFmpeg to be installed on your system for video processing.

## Windows Installation

### Option 1: Using Chocolatey (Recommended)
```bash
choco install ffmpeg
```

### Option 2: Manual Installation
1. Download FFmpeg from: https://www.gyan.dev/ffmpeg/builds/
2. Download the "ffmpeg-release-essentials.zip"
3. Extract to `C:\ffmpeg`
4. Add to PATH:
   - Open System Properties → Environment Variables
   - Edit "Path" variable
   - Add: `C:\ffmpeg\bin`
5. Restart your terminal

### Option 3: Using Scoop
```bash
scoop install ffmpeg
```

## Verify Installation
```bash
ffmpeg -version
ffprobe -version
```

## After Installation
Restart the Encoding service:
```bash
npm run dev:encoding
```

## Alternative: Docker-based Encoding (Future Enhancement)
If you prefer not to install FFmpeg locally, we can containerize the encoding service with FFmpeg pre-installed.
