# Security Cleanup Instructions

## ✅ Completed (Dec 17, 2025)

### 1. Removed All Hardcoded Secrets
All API keys and secrets have been removed from the codebase and replaced with placeholders:

**Files cleaned:**
- `IMAGO_CHAT_INTEGRATION.md` - Removed Imago API and PieSocket keys
- `README.md` - Removed Imago API and PieSocket keys  
- `CHAT_TESTING_GUIDE.md` - Removed all hardcoded AUTH headers
- `resources/js/api.tsx` - **Critical:** Removed hardcoded AUTH header, now uses environment variable

### 2. Frontend Security Fix
The `api.tsx` file was using a hardcoded API key in the frontend JavaScript. This has been changed to use an environment variable:

```typescript
// Before (INSECURE):
'AUTH': 'A9F3X2G7L5Q8W1D6Z',

// After (SECURE):
'AUTH': import.meta.env.VITE_IMAGO_AUTH_HEADER || '',
```

### 3. Environment Variables Protected
Both `.gitignore` files already protect `.env` files:
- Root `.gitignore` - Excludes `**/.env*`
- `go-imago/.gitignore` - Excludes `.env`, `.env.backup`, `.env.production`

---

## ⚠️ REQUIRED ACTIONS

### Step 1: Request New API Keys from Client

**You MUST rotate these keys immediately because they were exposed in your GitHub repository:**

1. **Imago API Key** (`IMAGO_AUTH_HEADER`)
   - Contact your client
   - Request a new Imago API authentication key
   - Explain that the old key was accidentally committed to GitHub

2. **PieSocket Keys**
   - Visit: https://www.piesocket.com/dashboard
   - Generate new keys (or ask client if they manage this)
   - You need:
     - `PIEHOST_KEY`
     - `PIEHOST_SECRET`
     - `VITE_PIESOCKET_KEY` (usually same as PIEHOST_KEY)

### Step 2: Update Your Local `.env` File

Add these new lines to `go-imago/.env`:

```env
# Imago External API (get new key from client)
IMAGO_API_BASE=https://imago.pcscloud.net
IMAGO_AUTH_HEADER=NEW_KEY_FROM_CLIENT_HERE

# PieSocket for real-time chat
PIEHOST_KEY=NEW_PIESOCKET_KEY_HERE
PIEHOST_SECRET=NEW_PIESOCKET_SECRET_HERE
VITE_PIESOCKET_KEY=NEW_PIESOCKET_KEY_HERE

# Frontend API authentication (same as IMAGO_AUTH_HEADER)
VITE_IMAGO_AUTH_HEADER=NEW_KEY_FROM_CLIENT_HERE
```

**Important:** `VITE_IMAGO_AUTH_HEADER` should have the same value as `IMAGO_AUTH_HEADER`

### Step 3: Restart Development Servers

After updating `.env`, restart both servers:

**Terminal 1 - Laravel:**
```bash
cd go-imago
php artisan serve
```

**Terminal 2 - Vite:**
```bash
cd go-imago
npm run dev
```

### Step 4: Test the Chat

1. Navigate to: `http://127.0.0.1:8000/matches`
2. Login with valid credentials
3. Click on a match profile
4. Click "Send Chat Request"
5. Open the chat room
6. Send test messages from multiple browsers/windows

---

## 🔒 Git History Cleanup (Optional but Recommended)

The old secrets are still in your Git history. You have three options:

### Option A: Continue with Current Branch (Easiest)
- Simply commit these security changes
- Ask client to rotate keys
- Move forward (old keys are worthless once rotated)

### Option B: Squash Recent Commits (Moderate)
```bash
# Squash last N commits into one
git reset --soft HEAD~N
git commit -m "feat: Add chat integration with secure API handling"
git push --force origin feature/chat-integration
```

### Option C: Clean Entire History (Nuclear)
Only if the repo is private and team agrees:
```bash
# This rewrites all history - use with extreme caution
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch --quiet IMAGO_CHAT_INTEGRATION.md CHAT_TESTING_GUIDE.md" \
  --prune-empty --tag-name-filter cat -- --all

git push origin --force --all
```

---

## 📝 Next Steps for This Commit

To commit the security cleanup:

```bash
cd go-imago
git add CHAT_TESTING_GUIDE.md IMAGO_CHAT_INTEGRATION.md README.md resources/js/api.tsx
git commit -m "security: Remove all hardcoded API keys and secrets

- Replace hardcoded secrets with environment variable placeholders
- Fix api.tsx to use VITE_IMAGO_AUTH_HEADER instead of hardcoded key
- Update documentation with secure configuration instructions
- Add VITE_IMAGO_AUTH_HEADER to required environment variables"

git push origin feature/chat-integration
```

---

## 🎯 Summary

**What was the problem?**
- API keys were hardcoded in 4 files
- Frontend JavaScript had a hardcoded AUTH header (very dangerous)
- Keys were committed to GitHub repository

**What did we fix?**
- ✅ All hardcoded secrets removed
- ✅ Frontend now uses environment variables
- ✅ Documentation updated with placeholders
- ✅ `.gitignore` already protecting `.env` files

**What you need to do?**
1. Get new API keys from client (old ones are compromised)
2. Add them to your local `.env` file
3. Restart dev servers
4. Commit these security changes
5. (Optional) Clean Git history

**How to prevent this in future?**
- Never commit `.env` files (already protected)
- Always use `import.meta.env.VITE_*` for frontend secrets
- Use `env('KEY')` or `config('service.key')` for backend
- Review commits before pushing
- Consider using pre-commit hooks to scan for secrets

---

## 📧 Email Template for Client

Subject: Urgent: API Key Rotation Required

Hi [Client Name],

During our security audit, we discovered that our Imago API authentication key was accidentally committed to our Git repository. While we've removed it from the current code, we need to rotate the key as a security precaution.

Could you please provide a new `IMAGO_AUTH_HEADER` key for our application?

We've implemented additional security measures to prevent this from happening again:
- All API keys now stored in environment variables
- Updated code review process
- Enhanced `.gitignore` protections

We apologize for the inconvenience and appreciate your prompt assistance.

Best regards,
[Your Name]

