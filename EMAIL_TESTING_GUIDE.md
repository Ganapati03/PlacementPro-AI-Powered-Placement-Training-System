# 📧 Email Testing Guide - Exam Notification

## ✅ Test Setup Verification

Based on the database check, the following is configured:

- **College Admin**: Atria (atria@example.com) - College: AIT
- **Registered Students**: 1 student found
  - GANAPATI GOUDA (ganapathigouda379@gmail.com) - CSE - Year 4
- **Email Service**: Gmail SMTP configured ✅

---

## 🚀 Step-by-Step Testing Instructions

### 1. Start the Application

**Backend Server:**
```bash
cd backend
npm run dev
```

**Frontend Server:**
```bash
cd frontend
npm run dev
```

### 2. Login as College Admin

1. Open the application in your browser (usually `http://localhost:3000` or `http://localhost:5173`)
2. Login with:
   - **Email**: `atria@example.com`
   - **Password**: [Check your database/seed file for the password]

### 3. Navigate to Students & Batches Section

1. After login, you'll see the Admin Dashboard
2. Click on the **"Students & Batches"** tab
3. You'll see two sub-tabs:
   - **Students List** - View and manage individual students
   - **Batch Management** - Send emails to batches/departments

---

## 📋 Test Scenario 1: Send Email to Selected Students

### Steps:

1. **Go to "Students List" sub-tab**
2. **Select Student(s)**:
   - Check the checkbox next to "GANAPATI GOUDA" (or use "Select All")
   - You'll see the count in the "Email Template Selection" button
3. **Click "Email Template Selection" button**
4. **Template Selection Dialog Opens**:
   - You'll see available templates including "Exam Notification"
   - **IMPORTANT**: You must select a template before sending
5. **Select "Exam Notification" template**:
   - Click on the "Exam Notification" template card
   - The subject and message fields will auto-fill
   - You can edit the content if needed
6. **Review Email Content**:
   - Subject: "Upcoming Exam Notification"
   - Body: Contains exam details template with placeholders
   - The placeholders like `{{student_name}}`, `{{department}}`, `{{batch}}` will be replaced automatically
7. **Click "Send Email"**
8. **Success Message**: You should see a success notification
9. **Check Email**: The student should receive a personalized email at `ganapathigouda379@gmail.com`

---

## 📋 Test Scenario 2: Send Email to Entire Batch/Department

### Steps:

1. **Go to "Batch Management" sub-tab**
2. **Choose a Department or Batch**:
   - Click "Email All CSE" button (for department-wide)
   - OR click "Email" button on a specific batch card
3. **System Fetches Students**:
   - The system will fetch all students matching the criteria
   - A loading indicator will show
4. **Template Selection Dialog Opens**:
   - Shows the number of recipients
   - Displays available templates
5. **Select "Exam Notification" template**
6. **Customize and Send**:
   - Review the email content
   - Edit if needed
   - Click "Send Email"
7. **All students in that batch/department receive the email**

---

## ✨ Expected Email Content

When the student receives the email, it should be personalized:

**Subject**: `Upcoming Exam Notification` (or customized)

**Body** (example):
```
Dear GANAPATI GOUDA,

An exam has been scheduled for your batch. Please find the details below:

Subject: [Subject Name]
Date: [Date]
Time: [Time]
Duration: [Duration]

Please be ready 15 minutes before the scheduled time.

Best regards,
College Admin
```

**Note**: The placeholders `{{student_name}}`, `{{department}}`, and `{{batch}}` are automatically replaced with:
- `{{student_name}}` → "GANAPATI GOUDA"
- `{{department}}` → "CSE"
- `{{batch}}` → "Year 4" (or actual batch name)

---

## 🔍 Verification Checklist

- [ ] Login successful as `atria@example.com`
- [ ] Can see student list in "Students List" tab
- [ ] Can select students using checkboxes
- [ ] "Email Template Selection" button is enabled when students are selected
- [ ] Template dialog opens with available templates
- [ ] "Exam Notification" template is visible and selectable
- [ ] Template content auto-fills subject and message
- [ ] Can edit email content before sending
- [ ] Email sends successfully (no errors)
- [ ] Success message appears
- [ ] Student receives email at `ganapathigouda379@gmail.com`
- [ ] Email content is personalized (name, department, batch replaced)
- [ ] Batch Management section works for department/batch emails

---

## 🐛 Troubleshooting

### Issue: "No templates found"
**Solution**: The system auto-creates default templates on first access. Refresh the page or check backend logs.

### Issue: "No valid recipients selected"
**Solution**: Ensure students have valid email addresses in the database.

### Issue: Email not sending
**Check**:
1. Backend server is running
2. Email service is configured in `.env` file
3. Check backend console for error messages
4. Verify Gmail credentials are correct

### Issue: Template selection not working
**Solution**: 
1. Ensure you've selected a template (green border indicates selection)
2. Or click "Write Custom Email" if you want to write without a template
3. Check browser console for JavaScript errors

### Issue: Students not appearing
**Solution**:
1. Verify students are registered under the same college (AIT)
2. Check that `college` field is set correctly in database
3. Verify you're logged in as the correct college admin

---

## 📊 Email Service Configuration

The system supports multiple email services:

1. **TestMail.app** (Recommended for testing):
   ```env
   TESTMAIL_USER=your_namespace@inbox.testmail.app
   TESTMAIL_PASS=your_password
   ```

2. **Gmail** (Currently configured):
   ```env
   GMAIL_USER=your_email@gmail.com
   GMAIL_APP_PASSWORD=your_app_password
   ```

3. **Development Mode** (Console logging only):
   - If no email service is configured, emails are logged to console

---

## 🎯 Key Features to Test

1. ✅ **Template Selection**: Must select template before sending
2. ✅ **Personalization**: Placeholders are replaced with student data
3. ✅ **Bulk Sending**: Can send to multiple students at once
4. ✅ **Batch Sending**: Can send to entire departments/batches
5. ✅ **Validation**: System prevents sending without template selection
6. ✅ **Error Handling**: Clear error messages for issues
7. ✅ **Success Feedback**: Confirmation when emails are sent

---

## 📝 Notes

- The "Exam Notification" template is created automatically when templates are first accessed
- All emails are logged in the database for audit purposes
- Email sending is asynchronous - large batches may take a few moments
- The system supports both template-based and custom emails

---

**Happy Testing! 🚀**

If you encounter any issues, check:
1. Backend console logs
2. Browser console (F12)
3. Network tab in browser DevTools
4. Email service configuration
