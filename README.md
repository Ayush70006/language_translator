# Neural Language Translator

A beautiful, AI-powered language translator with speech recognition and text-to-speech capabilities.

## 🚀 Quick Deploy
Upload all files to any static hosting service:
- Firebase Hosting
- Surge.sh
- Render
- Railway

## 📁 Project Structure

The project has been refactored into a modular structure for better maintainability:

- `standalone.html` - The main HTML file containing the structure.
- `style.css` - Contains all custom styles and animations.
- `script.js` - Handles application logic, API calls, and speech recognition.
- `README.md` - Documentation (this file).

## 🌟 Features

- 15+ supported languages
- Real-time translation via MyMemory API
- Speech-to-text input (Web Speech API)
- Text-to-speech output
- Beautiful animated UI with dark/light theme toggle
- Fully responsive design
- Client-side only - runs entirely in the browser

## 🔧 Local Development

To run the project locally:

1. Clone or download the repository.
2. Ensure `standalone.html`, `style.css`, and `script.js` are in the same folder.
3. Open `standalone.html` directly in your browser.
4. Alternatively, serve the files using a local server (e.g., Python `http.server`, Node.js `http-server`, or VS Code Live Server extension).

## 🐛 Troubleshooting

If the styles or scripts are not loading:
1. Ensure `style.css` and `script.js` are in the SAME directory as `standalone.html`.
2. Check your browser's console (F12) for any 404 errors.
3. If deploying, ensure your hosting service serves all static files correctly.

## 📝 License

Free to use and modify.
