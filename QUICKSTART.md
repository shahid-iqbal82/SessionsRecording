# Quick Start Guide

## Getting Started in 5 Minutes

### Step 1: Prepare Your API Keys (5 mins)

Before running the application, gather these API keys:

#### Google Cloud Speech-to-Text
```
1. Go to https://console.cloud.google.com
2. Create a new project or select existing one
3. Enable Speech-to-Text API:
   - Search for "Speech-to-Text"
   - Click "Enable"
4. Create API Key:
   - Go to Credentials
   - Create Credentials → API Key
   - Copy the key (starts with "AIzaSy...")
```

#### OpenAI API
```
1. Go to https://platform.openai.com/api-keys
2. Create new secret key
3. Copy the key (starts with "sk-")
   ⚠️ Save this securely - you won't see it again!
```

#### Firebase (Optional but Recommended)
```
1. Go to https://firebase.google.com
2. Create new project
3. Copy Project ID from Settings
```

### Step 2: Start the Application

```bash
# Navigate to project folder
cd "d:\Winsurf AI Projects\SessionsRecording"

# Start local server
npm start
# Server starts at http://localhost:8080
```

### Step 3: Enter Configuration

On first run, you'll see a setup modal:

```
┌─────────────────────────────────────────┐
│       Initial Setup Required            │
├─────────────────────────────────────────┤
│ Firebase Project ID:  [____________]    │
│ OpenAI API Key:       [____________]    │
│ Google Cloud Project: [____________]    │
├─────────────────────────────────────────┤
│          [Save Configuration]           │
└─────────────────────────────────────────┘
```

Fill in the values and click Save.

### Step 4: Start Your First Session

1. **Fill Session Info:**
   - Keyworker Name: [Your name]
   - Client Name: [Client name]
   - Session Date: [Today's date]

2. **Click "Start Recording"**
   - Allow microphone access
   - Wait for "Recording" status

3. **Start Speaking**
   - Keyworker asks questions
   - Client answers
   - System transcribes in real-time
   - Questions mark as answered automatically

4. **Click "Stop Recording"**
   - Session ends and saves

## Accessing Your Data

### View Session History
- Sessions are saved in Firebase (if configured)
- View in Firebase Console under Realtime Database → sessions

### Export Session Data
After recording, the system automatically saves:
- Complete transcript
- All questions and answers
- Confidence scores
- Timestamps

### Edit Questions
1. Click "⚙️ Manage Questions"
2. Click "Edit Question Templates"
3. Modify the JSON
4. Click "Save Questions"

## Common First-Run Issues

### "Microphone Access Denied"
- Check browser permissions
- Look for microphone icon in address bar
- Reload page and allow again

### "Invalid API Key"
- Double-check key is correct
- Verify in console that key hasn't expired
- Try regenerating the key

### "No Transcription Happening"
- Check Google Cloud API is enabled
- Verify API key is correct
- Ensure you have API quota available
- Try speaking louder/clearer

### "Questions Not Matching"
- Speak complete thoughts
- Allow system to process (2-3 seconds)
- Verify OpenAI API key is correct
- Check that you have API credits

## Support

If you encounter issues:

1. **Check Browser Console** (F12 → Console tab)
   - Look for red error messages
   - Take note of exact error

2. **Verify API Keys**
   - Test keys in respective service consoles
   - Ensure they're not revoked

3. **Check Network**
   - Open DevTools → Network tab
   - Look for failed requests (red X)

4. **Clear Cache**
   - Ctrl+Shift+Delete in browser
   - Clear all cache
   - Reload application

## Next Steps

After your first session:

1. **Customize Questions**
   - Edit question templates to match your workflow
   - Organize into logical sections

2. **Train the System**
   - More questions answered = better matching
   - System learns patterns over time

3. **Integrate with Your Workflow**
   - Export session data for further analysis
   - Integrate transcripts into your systems

4. **Production Deployment**
   - Move to secure server with HTTPS
   - Implement user authentication
   - Configure backup and disaster recovery

## Document Template

When exporting session data, you'll get:

```json
{
  "sessionId": "session_123456789",
  "timestamp": "2024-01-15T10:30:00Z",
  "keyworker": "John Doe",
  "client": "Jane Smith",
  "transcript": [
    { "speaker": "keyworker", "text": "Hello Jane" },
    { "speaker": "client", "text": "Hi there" }
  ],
  "answers": {
    "section_intro": {
      "q1": { "question": "Your name?", "answer": "Jane Smith" }
    }
  }
}
```

---

**Ready to start? Open http://localhost:8080 in your browser!**
