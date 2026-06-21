# 📧 Complete Email Template Selection Workflow

## 🎯 **Exactly How It Works - Step by Step**

Here's the complete workflow from clicking the template button to sending emails to students:

---

## **Step 1: Click Template Selection Button** 🖱️

### **In Students List:**
1. Go to **Admin Dashboard → Students & Batches → Students List**
2. Select students using checkboxes ☑️
3. Click **"Email Template Selection (2)"** button
   - Button is green with mail icon
   - Shows number of selected students

### **In Batch Management:**
1. Go to **Admin Dashboard → Students & Batches → Batch Management**
2. Click **"Email Template Selection - All CSE"** (for department)
   - OR click **"Email Templates"** on any batch card

---

## **Step 2: Template Selection Modal Opens** 📋

When you click any template button, the **"Email Template Selection & Composer"** modal opens with:

### **🎨 Available Templates Display:**
The system automatically shows **5 default templates**:

```
┌─────────────────────────┐ ┌─────────────────────────┐ ┌─────────────────────────┐
│ 📧 Exam Notification    │ │ 📧 General Announcement │ │ 📧 Placement Drive      │
│ Upcoming Exam...        │ │ Important Announcement  │ │ Placement Drive...      │
│ [Default Template]      │ │ [Default Template]      │ │ [Default Template]      │
└─────────────────────────┘ └─────────────────────────┘ └─────────────────────────┘

┌─────────────────────────┐ ┌─────────────────────────┐
│ 📧 Company Visit        │ │ 📧 Result Announcement  │
│ Company Visit...        │ │ Result Announcement...  │
│ [Default Template]      │ │ [Default Template]      │
└─────────────────────────┘ └─────────────────────────┘
```

### **✏️ Custom Option:**
```
┌─────────────────────────────────────────────────────────┐
│ ✏️ Write Custom Email (No Template)                    │
└─────────────────────────────────────────────────────────┘
```

---

## **Step 3: Select Your Template** ✅

### **Click on any template card:**
- **Template gets highlighted** with green border and checkmark ✓
- **Subject and body auto-fill** with template content
- **Template content appears** in the form below

### **Example - Selecting "Exam Notification":**
```
Subject: "Upcoming Exam Notification"
Body: "Dear Student,

An exam has been scheduled for your batch. Please find the details below:

Subject: [Subject Name]
Date: [Date]
Time: [Time]
Duration: [Duration]

Please be ready 15 minutes before the scheduled time.

Best regards,
College Admin"
```

---

## **Step 4: Customize Template (Optional)** ✏️

### **Edit the content:**
- **Modify subject line** if needed
- **Edit message body** - replace placeholders like [Subject Name], [Date], etc.
- **Use dynamic placeholders:**
  - `{{student_name}}` - Student's name
  - `{{department}}` - Student's department  
  - `{{batch}}` - Student's batch/year
  - `{{exam_name}}` - Exam name (if provided)

### **Example customization:**
```
Subject: "CSE Department - Mid-Term Exam Notification"
Body: "Dear {{student_name}},

An exam has been scheduled for your batch ({{department}} - {{batch}}). 
Please find the details below:

Subject: Data Structures
Date: January 15, 2024
Time: 10:00 AM
Duration: 3 hours

Please be ready 15 minutes before the scheduled time.

Best regards,
College Admin"
```

---

## **Step 5: Send to Students** 🚀

### **Click "Send Email" button:**
- **Green button** with send icon
- Shows recipient count: **"Send Email (25)"**
- Button is **only enabled** when template is selected and content is filled

### **What happens when you click:**
1. **Validation checks:**
   - ✅ Template selected or custom content provided
   - ✅ Subject and message not empty
   - ✅ Recipients list not empty

2. **Email processing:**
   - 📧 **Bulk email processing** starts
   - 🔄 **Progress tracking** shows "Sending to X students..."
   - 🎯 **Placeholder replacement** happens automatically
   - 📝 **Email logging** for audit trail

3. **Success confirmation:**
   - ✅ **Green success message**: "Successfully scheduled emails for delivery!"
   - 📊 **Summary**: "Bulk email processed: X sent, Y failed"
   - 🔄 **Modal closes** automatically after 2 seconds

---

## **🎯 Complete Example Workflow**

### **Scenario: Send exam notification to CSE students**

1. **Navigate:** Admin Dashboard → Students & Batches → Batch Management
2. **Click:** "Email Template Selection - All CSE" button
3. **Modal opens** showing 5 template options
4. **Select:** "Exam Notification" template card (gets green highlight ✓)
5. **Auto-fill:** Subject and body populate with template content
6. **Customize:** Replace [Subject Name] with "Data Structures", [Date] with "Jan 15", etc.
7. **Send:** Click "Send Email (45)" button
8. **Processing:** Shows "Sending to 45 students..." with spinner
9. **Success:** "Successfully scheduled emails for delivery!" message
10. **Done:** Modal closes, emails sent to all CSE students

---

## **📧 What Students Receive**

Each student gets a **personalized email** like:

```
To: john.doe@college.edu
Subject: CSE Department - Mid-Term Exam Notification

Dear John Doe,

An exam has been scheduled for your batch (CSE - Year 4). 
Please find the details below:

Subject: Data Structures
Date: January 15, 2024
Time: 10:00 AM
Duration: 3 hours

Please be ready 15 minutes before the scheduled time.

Best regards,
College Admin
```

**Notice:**
- `{{student_name}}` → "John Doe"
- `{{department}}` → "CSE"
- `{{batch}}` → "Year 4"

---

## **🔧 Default Templates Available**

The system comes with **5 pre-built templates**:

1. **📧 Exam Notification** - For exam schedules
2. **📢 General Announcement** - For general messages
3. **💼 Placement Drive** - For job placement notifications
4. **🏢 Company Visit** - For company visit announcements
5. **📊 Result Announcement** - For exam results

**Plus:** ✏️ **Custom Email** option for completely custom messages

---

## **✨ Key Features**

- 🎨 **Visual template selection** with cards
- 🔄 **Auto-fill** subject and body
- ✏️ **Editable content** after selection
- 🎯 **Dynamic placeholders** for personalization
- 📊 **Bulk processing** with progress tracking
- ✅ **Success/error feedback**
- 📝 **Email logging** for audit trail
- 🔒 **College-based access control**

---

## **🎉 Result**

**Perfect workflow:** Click → Select Template → Customize → Send → Done!

Your students receive professional, personalized emails using your selected template with their specific information automatically filled in. The entire process takes just a few clicks! 🚀