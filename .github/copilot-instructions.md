<!-- Smart Session Recording - Development Guidelines -->

# Smart Session Recording - Copilot Instructions

## Project Overview
This is a modern web-based session recording system with AI-powered question matching, real-time transcription, and a multi-tab interview wizard.

## Tech Stack
- **Frontend**: HTML5, CSS3, vanilla JavaScript (ES6+)
- **APIs**: Google Cloud Speech-to-Text, OpenAI GPT-3.5-turbo
- **Backend**: Firebase Realtime Database (optional)
- **Storage**: Browser LocalStorage (primary), Firebase (optional)

## Key Features to Maintain
- Real-time audio recording with transcription
- AI-powered question-answer matching
- Multi-section question wizard with progress tracking
- Live transcript display
- Editable question templates
- Session persistence
- Responsive design (desktop/tablet)

## File Structure
```
src/
├── css/styles.css              # All styling (responsive, modern UI)
├── js/
│   ├── app.js                  # Main orchestrator (800+ lines)
│   └── modules/
│       ├── audioRecorder.js    # Audio & transcription
│       ├── firebaseConfig.js   # Database operations
│       ├── questionMatcher.js  # AI matching logic
│       └── wizardManager.js    # Question tracking
```

## Development Guidelines

### Adding Features
1. Identify which module should handle the feature
2. Add methods to the appropriate module class
3. Update app.js to coordinate if needed
4. Test in browser DevTools console

### Modifying UI
- All styles in `src/css/styles.css`
- Use CSS variables for consistency
- Maintain responsive breakpoints
- Test on multiple screen sizes

### Adding API Integration
1. Create new module in `src/js/modules/`
2. Follow singleton pattern (create global instance)
3. Use callback pattern for async operations
4. Add error handling with console.error()

### Testing
- Use browser DevTools (F12) for debugging
- Check Network tab for API calls
- Monitor Console for errors
- Test on latest Chrome, Firefox, Safari

## Key Classes & Methods

### audioRecorder
- `initialize()` - Setup microphone
- `startRecording()` - Begin capturing audio
- `stopRecording()` - End capture and transcribe
- `getElapsedTime()` - Session duration
- `on(event, callback)` - Register listeners

### questionMatcher
- `matchAnswerToQuestion()` - AI-powered matching
- `generateSummary()` - Conversation analysis
- `setMatchThreshold()` - Adjust sensitivity

### wizardManager
- `initialize()` - Setup questions
- `markQuestionAnswered()` - Mark Q as done
- `nextSection()` - Navigate wizard
- `getWizardCompletionStatus()` - Progress

### firebaseManager
- `initialize()` - Connect to Firebase
- `saveSession()` - Store session data
- `loadQuestionTemplates()` - Retrieve questions

## Important Notes

### Security
- API keys are stored in localStorage (not secure for production)
- Implement backend service for production
- Never commit real API keys to repo
- Use HTTPS in production

### Performance
- Google Cloud Speech API charges per 15-second intervals
- OpenAI API charges per token usage
- Monitor costs regularly
- Implement cost controls if needed

### Browser Support
- Requires Web Audio API, MediaRecorder, Fetch API
- Test on Chrome, Firefox, Safari, Edge
- Mobile support limited (no record on most mobile browsers)

### Backwards Compatibility
- Maintain ES6+ syntax (modern JavaScript)
- Keep Firebase SDK at version 10+
- Test API response formats regularly

## Configuration

### First Run
- Application shows configuration modal
- Values stored in localStorage
- Can be reset by clearing browser storage

### API Keys Required
1. Google Cloud: Speech-to-Text API key
2. OpenAI: Chat completion API key
3. Firebase: Project ID (optional)

### Default Questions
- Located in `app.js` `getDefaultQuestionTemplates()`
- Can be customized through UI
- Support multiple sections and questions per section

## Deployment

### Development
```bash
npm start
# Runs on http://localhost:8080
```

### Production Considerations
1. Minify JavaScript files
2. Optimize CSS
3. Implement proper error handling
4. Use environment variables for API keys
5. Add rate limiting on API calls
6. Implement authentication
7. Use CDN for static files
8. Enable HTTPS only

## Debugging Tips

### Audio Issues
- Check microphone permissions
- Test with browser audio test
- Check system volume levels
- Verify microphone is working in other apps

### Transcription Issues
- Check Google Cloud API key validity
- Verify API is enabled in GCP console
- Check account has sufficient quota
- Monitor API usage in GCP console

### Question Matching Issues
- Verify OpenAI API key is correct
- Check API credits/balance
- Look at confidence scores
- Review browser console for API errors

### Firebase Issues
- Check Firebase credentials
- Verify database rules allow read/write
- Check network connectivity
- Monitor Firebase console for errors

## Future Enhancements

Potential improvements to consider:
- [ ] Multi-user support with authentication
- [ ] Advanced session analytics and reporting
- [ ] Video recording capability
- [ ] Multiple language support
- [ ] Batch session processing
- [ ] Custom AI model integration
- [ ] Advanced UI with charts/graphs
- [ ] Export to various formats (PDF, DOCX)
- [ ] Session playback with synchronized transcripts
- [ ] Advanced question management interface

## Resources

- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [MediaRecorder API](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder)
- [Google Cloud Speech-to-Text](https://cloud.google.com/speech-to-text/docs)
- [OpenAI Chat Completions](https://platform.openai.com/docs/api-reference/chat)
- [Firebase Realtime Database](https://firebase.google.com/docs/database)

## Support & Questions

For questions about the codebase:
1. Check relevant module documentation
2. Review method comments in source code
3. Check browser console for error messages
4. Review API service documentation
