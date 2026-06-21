# 🔍 Template Not Appearing - Debugging Guide

## Quick Checks

### 1. **Open Browser Console (F12)**
When you click "Email Template Selection", check the console for:
- `📧 Fetching email templates from /api/templates...`
- `✅ Templates API response received:`
- `❌ Failed to fetch templates from API:` (if error)

### 2. **Check Network Tab**
1. Open Browser DevTools (F12)
2. Go to **Network** tab
3. Click "Email Template Selection"
4. Look for request to `/api/templates`
5. Check:
   - **Status Code**: Should be `200` (not 401, 403, or 404)
   - **Response**: Should show array of templates
   - **Headers**: Should include `Authorization: Bearer <token>`

### 3. **Check Backend Console**
When templates are requested, you should see:
```
Returning X template(s) to user <email>
```

---

## Common Issues & Solutions

### Issue 1: **401 Unauthorized**
**Symptoms**: Console shows `Authentication required`

**Solution**:
- Make sure you're logged in
- Check if token exists: `localStorage.getItem('token')` or `localStorage.getItem('user')`
- Try logging out and logging back in

### Issue 2: **403 Forbidden**
**Symptoms**: Console shows `You do not have permission`

**Solution**:
- Make sure you're logged in as `admin` or `college_admin`
- Check your user role in database
- Verify route authorization allows your role

### Issue 3: **404 Not Found**
**Symptoms**: Console shows `Templates endpoint not found`

**Solution**:
- Check backend server is running
- Verify route is registered: `app.use('/api/templates', templateRoutes)`
- Check backend console for route registration

### Issue 4: **Empty Array**
**Symptoms**: Templates load but array is empty `[]`

**Solution**:
- Templates should auto-create on first access
- Check backend console for: `Seeded X default templates`
- Check database: `EmailTemplate` collection should have templates
- Click "🔄 Refresh" button in template dialog

### Issue 5: **Network Error**
**Symptoms**: Console shows `Network Error` or `ERR_NETWORK`

**Solution**:
- Check backend server is running on port 5000
- Verify API URL: `http://localhost:5000/api`
- Check CORS settings
- Check firewall/antivirus blocking requests

---

## Testing Steps

### Step 1: Test API Directly
Open browser console and run:
```javascript
// Get auth token
const user = JSON.parse(localStorage.getItem('user'));
const token = user?.token || localStorage.getItem('token');

// Test API call
fetch('http://localhost:5000/api/templates', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(r => r.json())
.then(data => console.log('Templates:', data))
.catch(err => console.error('Error:', err));
```

### Step 2: Check Backend Logs
When you open EmailComposer, backend should log:
```
Returning X template(s) to user <email>
```

### Step 3: Check Database
Connect to MongoDB and check:
```javascript
db.emailtemplates.find({})
```

Should return templates array.

---

## Manual Fix

If templates still don't appear:

1. **Create Template Manually**:
   - Go to "Email Templates" section
   - Click "Create Template"
   - Fill in name, subject, body
   - Save
   - Go back to "Students & Batches"
   - Click "Email Template Selection"
   - Your template should appear

2. **Check Backend Route**:
   - Open `backend/index.js`
   - Verify line 78: `app.use('/api/templates', templateRoutes);`
   - Restart backend server

3. **Restart Servers**:
   ```bash
   # Stop both servers (Ctrl+C)
   # Start backend
   cd backend && npm run dev
   
   # Start frontend (new terminal)
   cd frontend && npm run dev
   ```

---

## Expected Behavior

✅ **Working Correctly**:
- Click "Email Template Selection"
- See loading spinner briefly
- Templates appear in grid (3 columns)
- Can click template to select
- Subject and message auto-fill
- Can edit and send

❌ **Not Working**:
- Click "Email Template Selection"
- See "No templates found" message
- Or see error message
- Or nothing happens

---

## Debug Checklist

- [ ] Backend server running on port 5000
- [ ] Frontend server running
- [ ] Logged in as admin or college_admin
- [ ] Browser console shows API call
- [ ] Network tab shows 200 status
- [ ] Backend console shows template fetch
- [ ] Database has templates
- [ ] Route registered correctly
- [ ] No CORS errors
- [ ] No authentication errors

---

## Still Not Working?

1. **Check Browser Console** - Look for red errors
2. **Check Network Tab** - See actual API response
3. **Check Backend Console** - See server logs
4. **Check Database** - Verify templates exist
5. **Try Refresh Button** - Click 🔄 in template dialog
6. **Restart Servers** - Sometimes fixes issues

---

**The templates ARE being fetched from the same API endpoint (`/api/templates`) that the EmailTemplate section uses, so if templates appear in EmailTemplate section, they should appear in Students & Batches section too!**

