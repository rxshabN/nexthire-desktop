# NextHire Desktop Platform

## Running the Application (Development)

1. Run `npm install`
2. Ensure your `.env` file contains `WORKOS_CLIENT_ID` and `WORKOS_API_KEY`.
3. Run `npm run dev`

## Building for Production

This application uses `electron-builder` and securely archives source code into an `app.asar` file.

- **Windows:** Run `npm run pack:win`
- **macOS:** Run `npm run pack:mac`

The compiled installers will be placed in the `/release` directory.

---

## Important Note for Windows Evaluators (SmartScreen)

Because this application is signed using a local, self-signed `.pfx` certificate (as per assignment requirements) rather than a paid Extended Validation (EV) certificate, Windows Defender SmartScreen will flag the installer.

**To successfully install and test the executable:**

1. Double-click `NextHire Setup 1.0.0.exe` in the `release` folder.
2. When the blue "Windows protected your PC" screen appears, click **"More info"**.
3. Click the **"Run anyway"** button that appears at the bottom.
4. Follow the standard NSIS installation wizard.

---

## Important Note for macOS Evaluators (Gatekeeper)

Since this app is not notarized through the Apple Developer Program, macOS Gatekeeper will prevent it from launching via the standard double-click method.

**To successfully install and test on macOS:**

1. Open `NextHire-1.0.0.dmg` and drag the app to your **Applications** folder.
2. **Do NOT** double-click the app to open it for the first time.
3. Instead, **Right-Click** (or Control-click) the NextHire icon in Applications and select **Open**.
4. Click **Open** again in the confirmation dialog.
