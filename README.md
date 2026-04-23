# Smart Session Recording System - FREE VERSION ✅

A modern web-based application for recording live sessions between keyworkers and clients with **completely free** AI-powered question tracking and multi-tab interview wizard.

🎉 **NO API KEYS REQUIRED - COMPLETELY FREE FOREVER!**

## Features

### Core Functionality
- **Live Audio Recording**: Record sessions with high-quality audio using Web Speech API (free, browser built-in)
- **Real-time Transcription**: Using browser's native Web Speech API - completely free
- **Smart Question Matching**: Fuzzy matching with keyword extraction - free local processing
- **Multi-Tab Wizard Interface**: Organize questions into logical sections with visual progress tracking
- **Live Transcript Display**: Real-time display of conversation between keyworker and client
- **Question Status Tracking**: Visual indicators for answered/unanswered questions with confidence scores
- **Editable Question Templates**: Manage and customize question sets through the UI
- **Session Management**: Save sessions with complete transcript and answer data
- **Optional Firebase Integration**: Cloud backup (optional, Firebase free tier available)

### UI Features
- **Responsive Design**: Works on desktop and tablet devices
- **Real-time Updates**: Questions update as answers are detected
- **Color-Coded Status**: Green for completed questions, gray for pending
- **Progress Indicators**: Section and overall completion progress
- **Section Transitions**: Automatic or manual navigation between question sections
- **Completion Messages**: Visual notifications when sections are completed

## Architecture

### Project Structure

```
SessionsRecording/
├── index.html                      # Main HTML file
├── package.json                    # Dependencies
├── config/
│   └── config.example.json        # Configuration template
├── src/
│   ├── css/
│   │   └── styles.css             # All styling
│   └── js/
│       ├── app.js                 # Main application orchestrator
│       └── modules/
│           ├── firebaseConfig.js  # Firebase operations
│           ├── audioRecorder.js   # Audio recording & transcription
│           ├── questionMatcher.js # AI-powered question matching
│           └── wizardManager.js   # Question wizard management
└── README.md                       # This file
```

### Module Overview

#### `firebaseConfig.js`
- Firebase initialization and authentication
- Session data storage and retrieval
- Question template management
- Transcript and answer persistence

#### `audioRecorder.js`
- Web Audio API integration
- MediaRecorder management
- Google Cloud Speech-to-Text integration
- Audio format handling

#### `questionMatcher.js`
- OpenAI GPT integration for intelligent question matching
- Conversation history management
- Confidence scoring
- Fallback keyword matching

#### `wizardManager.js`
- Multi-section question organization
- Question status tracking
- Completion detection
- Progress calculation

#### `app.js`
- Main orchestrator of all modules
- UI rendering and interaction handling
- Session lifecycle management
- Event coordination

## Setup Instructions

### Prerequisites

1. **Google Cloud Account**
   - Create a Google Cloud project
   - Enable Speech-to-Text API
   - Create an API key

2. **OpenAI Account**
   - Create an account at https://openai.com
   - Generate an API key
   - Ensure you have API credits

3. **Firebase Account** (Optional)
   - Create a Firebase project
   - Set up Realtime Database
   - Configure authentication

### Installation

1. **Clone or Download Project**
   ```bash
   cd d:\Winsurf AI Projects\SessionsRecording
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Local Server**
   ```bash
   npm start
   # Or use any local HTTP server:
   # npx http-server .
   ```

4. **Open in Browser**
   - Navigate to `http://localhost:8080` (or your port)
   - The application will prompt for configuration on first run

### Configuration

On first launch, you'll be prompted to enter:

1. **Firebase Project ID** - Your Firebase project ID (optional for local storage fallback)
2. **OpenAI API Key** - Your secret OpenAI API key (required for question matching)
3. **Google Cloud Project ID** - Your GCP project ID for Speech-to-Text

Configuration is stored in browser's localStorage and can be updated by:
- Modifying `config/config.json`
- Using the configuration modal on first run
- Clearing localStorage to re-enter settings

### API Keys Setup

#### Google Cloud Speech-to-Text
1. Go to Google Cloud Console
2. Create new project or select existing
3. Enable Speech-to-Text API
4. Create API key (Credentials > Create Credentials > API Key)
5. Copy the API key

#### OpenAI API
1. Visit https://platform.openai.com
2. Go to API Keys section
3. Create new secret key
4. Copy and securely store the key

#### Firebase (Optional)
1. Go to https://firebase.google.com
2. Create new project
3. Enable Realtime Database
4. Get your project configuration

## Usage Guide

### Starting a Session

1. **Enter Session Details**
   - Click "Session Info" tab
   - Enter Keyworker Name
   - Enter Client Name
   - Select Session Date
   - Add any notes (optional)

2. **Start Recording**
   - Click "Start Recording" button
   - Microphone access will be requested
   - Recording status will show "Recording"
   - Session timer will start

### Recording Features

- **Pause/Resume**: Click pause to stop listening temporarily
- **Stop Recording**: End the session and save data
- **Clear Transcript**: Remove current transcript (doesn't affect saved data)

### Question Wizard

1. **View Questions**
   - Questions appear in the right panel
   - Each question shows number, text, and status

2. **Questions Answered Automatically**
   - As client speaks, AI matches responses to questions
   - Matched questions turn green with "✓"
   - Confidence scores are displayed

3. **Navigate Sections**
   - Click section tabs to jump between sections
   - Or use Previous/Next buttons
   - Only available after current section is complete

4. **Manage Questions**
   - Click "⚙️ Manage Questions"
   - Click "Edit Question Templates"
   - Modify JSON with new questions
   - Click "Save Questions"

### Question Format

Questions are organized in JSON format:

```json
{
  "id": "section_intro",
  "title": "Section 1: Introduction & Background",
  "description": "Get to know the client",
  "questions": [
    { "text": "Can you tell us your name?" },
    { "text": "How long have you been with us?" },
    { "text": "What is your current living situation?" }
  ]
}
```

## Configuration Details

### Speech Recognition Settings

```javascript
{
  "encoding": "WEBM_OPUS",        // Audio encoding format
  "sampleRateHertz": 48000,       // Sample rate
  "languageCode": "en-US",        // Language
  "enableAutomaticPunctuation": true  // Add punctuation automatically
}
```

### Question Matching

The system uses a two-step matching process:

1. **AI Matching (Primary)** - OpenAI analyzes semantic similarity
   - Confidence threshold: 60%
   - Handles paraphrasing and context
   - Provides reasoning for matches

2. **Keyword Fallback** - If AI unavailable
   - Extracts key words from question
   - Matches against transcript
   - Used when API is down

### Confidence Scoring

- **0-50%**: Low confidence (may require review)
- **50-75%**: Medium confidence (likely match)
- **75-100%**: High confidence (very likely match)

Threshold can be adjusted in `questionMatcher.setMatchThreshold(value)`

## Advanced Usage

### Custom Question Templates

Edit questions through the UI:
1. Click "⚙️ Manage Questions"
2. Click "Edit Question Templates"
3. Modify the JSON
4. Click "Save Questions"

Or directly modify and import JSON:
```javascript
const questions = [...]; // Your question array
wizardManager.updateQuestionTemplates(questions);
```

### Exporting Session Data

After stopping recording:
```javascript
const data = wizardManager.exportData();
console.log(JSON.stringify(data));
```

This exports:
- Section count
- Completion status
- All answers with timestamps
- Confidence scores

### Session Storage

Sessions are stored in:
- **Firebase**: If configured and connection successful
- **Browser LocalStorage**: Automatic fallback
- **Browser Memory**: If both above unavailable

## Troubleshooting

### Microphone Not Working
- Check browser permissions for microphone
- Allow access when prompted
- Try a different browser
- Restart the application

### Speech-to-Text Not Transcribing
- Verify Google Cloud API key is correct
- Check API is enabled in Google Cloud Console
- Ensure sufficient API quota
- Check browser console for errors

### Questions Not Matching
- Verify OpenAI API key is correct
- Check API credits/billing
- Speak clearly and complete thoughts
- Adjust confidence threshold lower
- Check browser console for API errors

### Firebase Not Saving
- Verify Firebase configuration
- Check database rules allow write access
- Application will fall back to localStorage
- Check network connectivity

### Performance Issues
- Close other browser tabs
- Clear browser cache
- Reduce question template size
- Check internet connection speed

## Browser Compatibility

### Supported Browsers
- Chrome/Chromium 80+
- Firefox 75+
- Safari 14+
- Edge 80+

### Required Features
- Web Audio API
- MediaRecorder API
- Fetch API
- LocalStorage
- WebM Opus codec support (for audio)

## Security Notes

⚠️ **Important Security Considerations:**

1. **API Keys**: Never commit API keys to version control
2. **HTTPS**: Always use HTTPS in production
3. **Data Privacy**: Encrypt sensitive data before transmission
4. **Access Control**: Implement authentication layer
5. **Audit Logging**: Log all data access and modifications

### In Production

- Move API keys to secure backend service
- Implement user authentication
- Add role-based access control
- Use environment variables for configuration
- Enable HTTPS only
- Implement data encryption
- Set up audit logging
- Regular security audits

## Performance Optimization

### Tips for Better Performance

1. **Reduce Question Count**: Fewer questions = faster matching
2. **Optimize Audio Settings**: Adjust sample rate as needed
3. **Enable Caching**: Use service workers (future enhancement)
4. **Lazy Load**: Load Firebase only when needed
5. **Debounce**: Throttle real-time updates

## Future Enhancements

- [ ] Multi-user support with role management
- [ ] Advanced session analytics
- [ ] Custom confidence threshold per question
- [ ] Multiple language support
- [ ] Video recording capability
- [ ] Session playback with highlight sync
- [ ] Advanced answer editing UI
- [ ] Batch session processing
- [ ] Custom AI model integration
- [ ] Export to PDF/DOCX reports

## Contributing

To contribute to this project:

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## Support

For issues or questions:
- Check the Troubleshooting section
- Review browser console for errors
- Check API service status
- Contact support with session ID

## License

MIT License - Feel free to use and modify as needed.

## Changelog

### Version 1.0.0 (Initial Release)
- Live session recording with transcription
- AI-powered question matching
- Multi-tab question wizard
- Firebase integration
- Editable question templates
- Real-time transcript display
- Session data persistence

## Contact

For questions or feedback, please reach out to the development team.

---

**Built with ❤️ for better keyworker-client interactions**
