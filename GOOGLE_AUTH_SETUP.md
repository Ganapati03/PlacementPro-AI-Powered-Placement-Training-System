# Google OAuth Setup Instructions

To enable Google Login, you need to obtain a **Google Client ID** and configure your project. Follow these steps:

## Step 1: Create a Project in Google Cloud Console

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Click on the project dropdown at the top left and select **"New Project"**.
3. Enter a project name (e.g., "Placement Training System") and click **Create**.

## Step 2: Configure OAuth Consent Screen

1. In the left sidebar, navigate to **APIs & Services** > **OAuth consent screen**.
2. Select **External** (for testing) or **Internal** (if you have a Google Workspace organization) and click **Create**.
3. Fill in the **App Information**:
   - **App name**: Placement System
   - **User support email**: Your email
4. Fill in **Developer Contact Information** (your email).
5. Click **Save and Continue** (you can skip Scopes and Test Users for now).

## Step 3: Create OAuth 2.0 Credentials

1. Go to **APIs & Services** > **Credentials**.
2. Click **+ CREATE CREDENTIALS** > **OAuth client ID**.
3. Select **Web application** as the "Application type".
4. Name user client (e.g., "React Frontend").
5. Under **Authorized JavaScript origins**, add:
   - `http://localhost:5173` (or your frontend port)
   - `http://localhost:3000` (just in case)
6. Under **Authorized redirect URIs**, add:
   - `http://localhost:5173`
   - `http://localhost:5173/auth/google/callback` (optional, but good practice)
7. Click **Create**.
8. **Copy** the **Client ID** (it looks like `12345...apps.googleusercontent.com`).

## Step 4: Update Your Code

### 1. Frontend Config
Open `frontend/src/main.tsx` and paste your Client ID:

```typescript
// frontend/src/main.tsx
const GOOGLE_CLIENT_ID = "YOUR_PASTED_CLIENT_ID.apps.googleusercontent.com";
```

### 2. Backend Config
Open or create a `.env` file in your `backend/` directory and add:

```env
GOOGLE_CLIENT_ID=YOUR_PASTED_CLIENT_ID.apps.googleusercontent.com
```

## Step 5: Restart Servers

1. Stop your backend server (Ctrl+C).
2. Start it again: `npm run dev` (in backend folder).
3. Restart your frontend server if needed.

---

**Note:** If you get a "popup_closed_by_user" or "access_denied" error, ensure your `http://localhost:5173` is exactly matched in "Authorized JavaScript origins" in the Google Console.
