# 📧 Email Troubleshooting Guide

## ✅ Email Service Status

**Good News**: The email service is configured and working! The test email was sent successfully.

**Test Results:**
- ✅ Gmail SMTP configured correctly
- ✅ Email sent successfully (Message ID: `<3a78154d-4ad4-2ad7-205c-e55cd2183822@gmail.com>`)
- ✅ Gmail accepted the email

---

## 🔍 Why Emails Might Not Arrive

### 1. **Check Spam/Junk Folder** ⚠️ MOST COMMON ISSUE
- Emails from automated systems often go to spam
- Check the spam/junk folder in your email client
- Mark as "Not Spam" if found there

### 2. **Email Delivery Delay**
- Gmail may take 1-5 minutes to deliver emails
- Sometimes up to 15 minutes during high traffic
- **Wait a few minutes** before checking again

### 3. **Check Backend Console Logs**
When you send an email from the application, check the backend console for:
- ✅ `Message sent successfully!` - Email was sent
- ❌ `Error sending email` - There was an error

### 4. **Verify Recipient Email Address**
- Make sure the student's email address is correct in the database
- Check for typos in email addresses

### 5. **Gmail Security Settings**
- Gmail may block emails if:
  - "Less secure app access" is disabled (for older accounts)
  - App Password is incorrect or expired
  - Account has 2FA enabled but App Password not used

---

## 🧪 How to Test Email Sending

### Option 1: Direct Test Script
```bash
cd backend
node test_email_direct.js
```

This will:
- Check email configuration
- Send a test email to `ganapathigouda379@gmail.com`
- Show detailed results

### Option 2: Test from Application
1. Login as college admin (`atria@example.com`)
2. Go to "Students & Batches" tab
3. Select a student
4. Click "Email Template Selection"
5. Select "Exam Notification" template
6. Click "Send Email"
7. **Check backend console** for sending status

---

## 📊 Check Email Logs

The system logs all email attempts in the database. Check:

1. **Backend Console**: Look for email sending messages
2. **Database**: Check `EmailLog` collection for email history
3. **Frontend**: Error messages will appear in the email dialog

---

## 🔧 Common Issues & Solutions

### Issue: "Email service not configured"
**Solution**: Add to `backend/.env`:
```env
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=your_app_password
```

### Issue: "Authentication failed" (EAUTH error)
**Solution**: 
- For Gmail, you MUST use an App Password, not your regular password
- Generate App Password: Google Account → Security → 2-Step Verification → App Passwords

### Issue: "Connection failed" (ECONNECTION error)
**Solution**:
- Check internet connection
- Verify SMTP settings are correct
- Check firewall settings

### Issue: Email sent but not received
**Solutions**:
1. Check spam folder
2. Wait 5-15 minutes
3. Verify recipient email is correct
4. Check if recipient's email provider is blocking emails

### Issue: "All emails failed to send"
**Solution**:
- Check backend console for specific error messages
- Verify email service configuration
- Test with `test_email_direct.js` script

---

## 📝 Backend Console Messages

### ✅ Success Messages:
```
📧 Sending email to user@example.com with subject: ...
📤 Using email service: Gmail
✅ Message sent successfully!
   Message ID: <...>
   Accepted: ['user@example.com']
```

### ❌ Error Messages:
```
❌ Error sending email:
   Error Message: ...
   Error Code: EAUTH (authentication failed)
   💡 Authentication failed. Check your email credentials
```

---

## 🎯 Next Steps

1. **Check Spam Folder** - Most emails end up here initially
2. **Wait 5 Minutes** - Gmail delivery can be delayed
3. **Check Backend Logs** - See if email was actually sent
4. **Run Test Script** - Verify email service is working
5. **Verify Email Address** - Make sure recipient email is correct

---

## 💡 Tips

- **Gmail App Password**: Always use App Password for Gmail, not regular password
- **Test First**: Use `test_email_direct.js` to verify email service before sending bulk emails
- **Check Logs**: Always check backend console when sending emails
- **Spam Folder**: First place to check if email doesn't arrive
- **Delivery Time**: Allow 5-15 minutes for email delivery

---

## 📞 Still Not Working?

If emails still don't arrive after checking all above:

1. Run the test script: `node test_email_direct.js`
2. Check backend console when sending from application
3. Verify `.env` file has correct credentials
4. Check Gmail account settings (App Password, 2FA)
5. Try sending to a different email address to test

---

**Remember**: The email service IS working (test confirmed). If emails don't arrive, they're likely in spam or there's a delay in delivery.

