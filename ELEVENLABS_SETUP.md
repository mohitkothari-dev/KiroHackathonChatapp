# ElevenLabs API Setup Instructions

## Getting Your ElevenLabs API Key

The application requires a valid ElevenLabs API key for voice synthesis functionality. Follow these steps to get your API key:

### Step 1: Create an ElevenLabs Account
1. Go to [ElevenLabs.io](https://elevenlabs.io)
2. Sign up for a free account
3. Verify your email address

### Step 2: Get Your API Key
1. Log into your ElevenLabs dashboard
2. Go to your Profile settings (click your avatar in the top right)
3. Navigate to the "API Keys" section
4. Click "Create API Key"
5. Copy the generated API key

### Step 3: Update Your Environment Variables
1. Open your `.env` file
2. Replace `your_elevenlabs_api_key_here` with your actual API key:
   ```
   NEXT_PUBLIC_ELEVENLABS_API_KEY=your_actual_api_key_here
   ```

### Step 4: Choose a Voice ID
The default voice ID is set to `pNInz6obpgDQGcFmaJgB` (Adam voice). You can:
- Keep the default voice
- Or choose a different voice from the ElevenLabs library and update `NEXT_PUBLIC_ELEVENLABS_VOICE_ID`

### Step 5: Restart Your Application
After updating the environment variables, restart your development server:
```bash
npm run dev
```

## Troubleshooting

### Common Issues:
1. **401 Unauthorized**: Invalid API key format or expired key
2. **400 Bad Request**: Invalid voice ID
3. **429 Rate Limited**: Exceeded free tier limits

### Free Tier Limits:
- 10,000 characters per month
- 3 custom voices
- Standard voices available

### If Voice Synthesis Fails:
The application will gracefully fall back to text-only responses if voice synthesis fails. The chat functionality will continue to work normally.

## Testing Your Setup
Once configured, try sending a message in the chat. If voice synthesis is working, you should hear the AI response spoken aloud.