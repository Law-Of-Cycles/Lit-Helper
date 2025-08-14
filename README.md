# Lit-Helper 2.0: AI Reading Assistant

A Chrome extension that helps you understand technical literature with AI-powered explanations. Perfect for remote sensing papers and technical documents.

## Features

- **AI-Powered Term Explanations**: Right-click any technical term (1-4 words) to get instant, contextual explanations
- **Long Sentence Analysis**: Select complex sentences and get detailed grammatical breakdowns
- **Sliding Sidebar Interface**: Beautiful, non-intrusive sidebar that slides in from the right
- **Stream Response**: Real-time streaming responses from AI for faster feedback
- **Dark/Light Theme**: Toggle between themes in the options page
- **Neon Text Highlighting**: Selected text is highlighted with an eye-catching neon effect

## Installation

1. Clone this repository
   ```bash
   git clone https://github.com/yourusername/Lit-Helper.git
   ```
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the project directory

## Usage

### Initial Setup
1. Click the extension icon and select "Options" or right-click the extension and choose "Options"
2. Enter your OpenAI API key
3. (Optional) Customize the model name and temperature
4. Click "Save Settings" and test the connection

### Using the Extension

#### For Technical Terms:
1. Select any technical term (1-4 words) on any webpage
2. Right-click and choose "用 Lit-Helper 分析"
3. The sidebar will slide in with:
   - Core definition in Chinese
   - Easy-to-understand explanation
   - Practical application examples

#### For Complex Sentences:
1. Select a long or complex sentence
2. Right-click and choose "用 Lit-Helper 分析"
3. The sidebar will show:
   - Complete Chinese translation
   - Grammatical structure breakdown
   - Key vocabulary explanations

#### Sidebar Controls:
- Click the ✕ button to close the sidebar
- Click the extension icon in the toolbar to toggle sidebar visibility
- The sidebar remembers its state between uses

## Project Structure

```
Lit-Helper/
├── manifest.json      # Extension manifest (v3)
├── background.js      # Service worker for handling API calls
├── content.js         # Content script with sidebar manager
├── options.html       # Settings page with Tailwind UI
├── options.js         # Options page logic
├── style.css          # Main styles and theme variables
├── sidebar.css        # Sidebar-specific styles
└── icons/            # Extension icons
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## Key Features in v2.0

- **Shadow DOM Isolation**: The sidebar uses Shadow DOM to prevent style conflicts
- **Streaming API**: Real-time token streaming for faster response times
- **Modern UI**: Tailwind CSS for the options page with dark mode support
- **Smart Detection**: Automatically determines if selection is a term or sentence
- **No Extra Permissions**: Only requires contextMenus and activeTab permissions

## Configuration

The extension uses the OpenAI API for AI responses. You'll need:
- An OpenAI API key (get one at https://platform.openai.com)
- Sufficient API credits for usage

### Default Settings:
- Model: `gpt-4o` (customizable)
- Temperature: `0.7` (adjustable from 0-2)
- API Endpoint: OpenAI's default endpoint

## Screenshots

![Term Explanation](screenshots/term-explanation.gif)
*Right-click a technical term for instant explanation*

![Sentence Analysis](screenshots/sentence-analysis.gif)
*Complex sentence grammatical breakdown*

![Options Page](screenshots/options-page.png)
*Clean, modern options page with dark mode*

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.
