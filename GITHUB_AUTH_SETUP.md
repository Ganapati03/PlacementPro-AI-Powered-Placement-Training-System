# GitHub OAuth Setup Instructions

To enable GitHub Login, you need to obtain a **Client ID** and **Client Secret** from GitHub.

## Step 1: Create a GitHub OAuth App

1. Go to your [GitHub Settings](https://github.com/settings/profile).
2. Scroll down and click **<> Developer settings** (on the left sidebar).
3. Select **OAuth Apps** (under "OAuth Apps", not "GitHub Apps").
4. Click **New OAuth App**.

## Step 2: Register Application

1. **Application Name**: Placement Training System (or any name).
2. **Homepage URL**: `http://localhost:5173`
3. **Authorization callback URL**: `http://localhost:5173`
   - *Note: It is important deeply that this matches identically with your running frontend URL.*
4. Click **Register application**.
## Step 3: Copy Credentials
1. On the next screen, you will see **Client ID**. Copy it.
2. Click **Generate a new client secret**. Copy it.

## Step 4: Update Code

### 1. Frontend Config
Open `frontend/src/components/LoginScreen.tsx` and find:

```typescript
const GITHUB_CLIENT_ID = "YOUR_GITHUB_CLIENT_ID";
```
Replace the placeholder with your actual **Client ID**.

### 2. Backend Config
Open or create a `.env` file in your `backend/` directory and add:

```env
GITHUB_CLIENT_ID=YOUR_COPIED_CLIENT_ID
GITHUB_CLIENT_SECRET=YOUR_COPIED_CLIENT_SECRET
```
*(Make sure to add the Google config here too if you haven't already).*

## Step 5: Restart Servers
1. Restart your backend server (`npm run dev`).
2. Frontend hot-reload should handle the change, but refreshing is good.
---
**How it works**:
1. Clicking "GitHub" redirects you to GitHub.
2. After approval, GitHub redirects back to `http://localhost:5173/?code=...`.
3. The app sees the `code`, sends it to your backend.
4. Backend exchanges `code` for `access_token` and logs you in!
