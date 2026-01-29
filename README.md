# Syndie → Slack Webhook Integration

A production-ready webhook receiver that captures LinkedIn reply notifications from Syndie and posts them to Slack.

## Features

✅ **Token Authentication**: Secure URL token-based authentication  
✅ **Rich Slack Messages**: Formatted notifications with lead details, job title, location, email & more  
✅ **Type-Safe**: Built with TypeScript for reliability  
✅ **Zero Database**: Serverless & stateless design  
✅ **Free Hosting**: Deploy on Vercel in 2 minutes

---

## Quick Setup

### 1️⃣ Create Slack Incoming Webhook

> ⚠️ **Note**: This uses Slack's Incoming Webhooks (legacy feature, but fully supported). Works perfectly for simple webhook notifications.

1. In Slack, create a channel: `#syndie-replies` (or `#outreach-replies`)
2. Add the **Incoming Webhooks** app to that channel
3. Copy the webhook URL (looks like `https://hooks.slack.com/services/...`)

### 2️⃣ Use Pre-Generated Webhook Secret

Your webhook secret is already generated in `.env.local`:

```
52c6468943019d61ab2c689e3f818de173773753d77deb98ca26276cd63a5afa
```

> 💡 **For production**: Generate a new secret with:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

### 3️⃣ Configure Environment Variables

**Local development:**

Edit `.env.local` with your values:

```bash
SLACK_WEBHOOK_URL="https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXX"
WEBHOOK_SECRET="your-64-character-hex-string-here"
```

**Vercel deployment:**

Go to your Vercel project → Settings → Environment Variables and add:

- `SLACK_WEBHOOK_URL` → (your Slack webhook URL)
- `WEBHOOK_SECRET` → (your generated secret)

### 4️⃣ Deploy to Vercel

**Option A: Vercel CLI**

```bash
npm install -g vercel
vercel
vercel --prod
```

**Option B: GitHub Integration**

1. Push this repo to GitHub
2. Import project at [vercel.com/new](https://vercel.com/new)
3. Add environment variables in dashboard
4. Deploy

### 5️⃣ Get Your Webhook URL

After deploying, your webhook endpoint will be:

```
https://your-app.vercel.app/api/syndie/reply?token=YOUR_WEBHOOK_SECRET
```

**⚠️ Replace `YOUR_WEBHOOK_SECRET` with your actual secret from step 2.**

---

## Testing

### Test Locally (PowerShell)

```powershell
$body = @{
  id = "test-123"
  firstName = "John"
  lastName = "Doe"
  linkedinUrl = "https://linkedin.com/in/johndoe"
  jobtitle = "Senior Software Engineer"
  location = "San Francisco Bay Area"
  email = "john@example.com"
  campaign = @{
    name = "Outreach Campaign Q1"
    leadList = @{
      name = "Tech Recruiters"
      listType = "RECRUITERS"
    }
    seat = @{
      publicIdentifier = "yourprofile"
    }
  }
  reply = @{
    message = "Hi! I'm interested in learning more about your company."
    timestamp = (Get-Date).ToUniversalTime().ToString("o")
    type = "linkedin"
  }
} | ConvertTo-Json -Depth 10

Invoke-WebRequest `
  -Uri "http://localhost:3000/api/syndie/reply?token=52c6468943019d61ab2c689e3f818de173773753d77deb98ca26276cd63a5afa" `
  -Method POST `
  -Body $body `
  -ContentType "application/json"
```

### Test Production (cURL)

```bash
curl -X POST "https://your-app.vercel.app/api/syndie/reply?token=52c6468943019d61ab2c689e3f818de173773753d77deb98ca26276cd63a5afa" \
  -H "Content-Type: application/json" \
  -d '{
    "id": "test-123",
    "firstName": "John",
    "lastName": "Doe",
    "linkedinUrl": "https://linkedin.com/in/johndoe",
    "jobtitle": "Senior Software Engineer",
    "location": "San Francisco",
    "email": "john@example.com",
    "campaign": {
      "name": "Q1 Campaign",
      "leadList": {"name": "Tech Recruiters", "listType": "RECRUITERS"},
      "seat": {"publicIdentifier": "yourprofile"}
    },
    "reply": {
      "message": "Thanks for reaching out!",
      "timestamp": "2026-01-29T10:30:00Z",
      "type": "linkedin"
    }
  }'
```

---

## Security

### URL Token Authentication

The webhook uses secure token-based authentication via URL parameter:

```
https://your-app.vercel.app/api/syndie/reply?token=52c6468943019d61ab2c689e3f818de173773753d77deb98ca26276cd63a5afa
```

**How it works:**
1. Token is validated against `WEBHOOK_SECRET` environment variable
2. Unauthorized requests return 401 status
3. Token should be kept secret and only shared with Syndie

**Security best practices:**
- ✅ Use HTTPS (Vercel provides this automatically)
- ✅ Keep token in environment variables (never commit to git)
- ✅ Regenerate token if compromised

---

## Slack Message Format

When a LinkedIn reply arrives, you'll see a rich, formatted message:

```
🔔 *New LinkedIn Reply*

*Lead:* John Doe · Senior Software Engineer
*Profile:* https://linkedin.com/in/johndoe
*Location:* San Francisco Bay Area
*Email:* john@example.com

*Campaign:* Q1 Outreach Campaign
*Lead List:* Tech Recruiters (RECRUITERS)
*Your Account:* https://www.linkedin.com/in/yourprofile
*Reply Time:* 1/29/2026, 10:30:00 AM

*Message:*
>Hi! I'm interested in learning more about your company.
>Can we schedule a call this week?
```

**Includes:**
- Lead name with job title
- LinkedIn profile link
- Location and email (if available)
- Campaign and lead list details
- Your LinkedIn account
- Formatted reply timestamp
- Multi-line message support

---

## Local Development

```bash
# Install dependencies
npm install

# Run dev server
npm run dev
```

The webhook will be available at:  
`http://localhost:3000/api/syndie/reply?token=YOUR_WEBHOOK_SECRET`

---

## Configuration in Syndie

When configuring the reply webhook in Syndie:

1. **Webhook URL**: `https://your-app.vercel.app/api/syndie/reply?token=52c6468943019d61ab2c689e3f818de173773753d77deb98ca26276cd63a5afa`
2. **Events**: LinkedIn Replies are automatically sent
3. **Method**: POST (automatic)

> 💡 **Tip**: Syndie automatically sends webhooks when leads reply to your LinkedIn messages. No additional configuration needed beyond the URL.

---

## Troubleshooting

### "Unauthorized" (401) Error

- Check that `WEBHOOK_SECRET` in Vercel env vars matches the token in your URL
- Verify URL format: `...?token=52c6468943019d61ab2c689e3f818de173773753d77deb98ca26276cd63a5afa`
- Make sure there are no extra spaces in the token

### "Slack webhook not configured" (500) Error

- Ensure `SLACK_WEBHOOK_URL` is set in Vercel environment variables
- Test your Slack URL directly:
  ```bash
  curl -X POST "YOUR_SLACK_URL" -H "Content-Type: application/json" -d '{"text":"Test"}'
  ```

### Messages Not Appearing in Slack

- Check Vercel function logs: Project → Deployments → View Function Logs
- Verify your Slack webhook URL is correct
- Make sure the Incoming Webhooks app is active in your channel
- Check if Slack channel is archived

### "Bad payload" (400) Error

Required fields from Syndie:
- `id`, `linkedinUrl`, `campaign.name`, `reply.message`

This usually means Syndie's payload format changed. Check Vercel logs for details.

---

## Next Steps (Optional)

### Add Deduplication with Vercel KV

Prevent duplicate messages if Syndie retries:

```bash
npm install @vercel/kv
```

Store processed webhook IDs with 24-hour TTL.

### Add Slack Interactive Buttons

Use Slack Block Kit for buttons like "View in Syndie" or "Mark Important".

### Upgrade to Full Slack App

For advanced features (interactive buttons, modals, slash commands), migrate from Incoming Webhooks to a full Slack App with Bot Token authentication.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Hosting**: Vercel (serverless)
- **Security**: URL token authentication
- **Integration**: Syndie → Slack Incoming Webhooks

---

## License

MIT

---

## Support

Questions? Open an issue or check the [Vercel deployment docs](https://vercel.com/docs).
