
// --- HTML Templates Helper ---
export const getTemplate = (type, data) => {
    const baseStyle = `
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        line-height: 1.6;
        color: #333;
        max-width: 600px;
        margin: 0 auto;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        overflow: hidden;
    `;
    const headerStyle = `
        background-color: #2EC866;
        color: #000;
        padding: 20px;
        text-align: center;
    `;
    const contentStyle = `
        padding: 20px;
        background-color: #ffffff;
    `;
    const footerStyle = `
        background-color: #f4f4f4;
        padding: 10px;
        text-align: center;
        font-size: 12px;
        color: #666;
    `;
    
    let subject = "";
    let body = "";

    switch (type) {
        case 'registration':
            subject = "Welcome to AI Placement Training System!";
            body = `
                <h2 style="color: #2EC866;">Welcome, ${data.name}!</h2>
                <p>We are thrilled to have you on board from the <strong>${data.department || 'General'}</strong> department.</p>
                <p>Get ready to supercharge your placement preparation with our AI-driven tools.</p>
                <a href="${data.loginLink || '#'}" style="display: inline-block; padding: 10px 20px; background-color: #2EC866; color: white; text-decoration: none; border-radius: 5px; margin-top: 10px;">Login to Dashboard</a>
            `;
            break;
        case 'exam_notification':
            subject = `Exam Alert: ${data.subject}`;
            body = `
                <h3>New Exam Scheduled</h3>
                <p>Dear Student,</p>
                <p>An exam has been scheduled for your department.</p>
                <ul style="list-style: none; padding: 0;">
                    <li><strong>Subject:</strong> ${data.subject}</li>
                    <li><strong>Date:</strong> ${data.date}</li>
                    <li><strong>Time:</strong> ${data.time}</li>
                </ul>
                <p>Please be ready 15 minutes before the start time.</p>
                <a href="${data.examLink}" style="display: inline-block; padding: 10px 20px; background-color: #2EC866; color: white; text-decoration: none; border-radius: 5px;">Go to Exam Portal</a>
            `;
            break;
        case 'ai_report':
            subject = "Your Weekly AI Performance Report";
            body = `
                <h3>Performance Summary</h3>
                <p>Here is your weekly analysis:</p>
                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 10px;">
                    <strong>Weak Topics:</strong> ${data.weakTopics}
                </div>
                <div style="background-color: #e6fffa; padding: 15px; border-radius: 5px; margin-bottom: 10px;">
                    <strong>Improvements:</strong> ${data.improvements}
                </div>
                <p><strong>Recommended Daily Tasks:</strong></p>
                <p>${data.tasks}</p>
            `;
            break;
        case 'daily_quiz':
            subject = "Daily Quiz Reminder";
            body = `
                <h3>Don't break your streak!</h3>
                <p>Your daily quiz is ready. Spend 10 minutes to improve your aptitude scores.</p>
                <a href="${data.quizLink}" style="display: inline-block; padding: 10px 20px; background-color: #2EC866; color: white; text-decoration: none; border-radius: 5px;">Take Quiz</a>
            `;
            break;
        case 'company_shortlist':
            subject = "Congratulations! You have been Shortlisted";
            body = `
                <h2 style="color: #2EC866;">Great News!</h2>
                <p>You have been shortlisted for an interview with <strong>${data.companyName}</strong>.</p>
                <p><strong>Role:</strong> ${data.role}</p>
                <p>Please check your dashboard for further interview details and schedule.</p>
            `;
            break;
        case 'certificate':
            subject = "Course Completion Certificate";
            body = `
                <h3>Congratulations!</h3>
                <p>You have successfully completed the <strong>${data.courseName}</strong> course.</p>
                <p>Please find your certificate attached to this email.</p>
                <p>Keep up the great learning!</p>
            `;
            break;
         case 'password_reset':
            subject = "Password Reset Request";
            body = `
                <h3>Reset Your Password</h3>
                <p>We received a request to reset your password. Click the link below to proceed:</p>
                <a href="${data.resetLink}" style="color: #2EC866;">Reset Password</a>
                <p>If you didn't request this, please ignore this email.</p>
            `;
            break;
        case 'custom':
            subject = data.subject || "Notification from College Admin";
            body = `
                <div style="white-space: pre-wrap;">${data.message}</div>
            `;
            break;
        default:
            subject = "Notification";
            body = `<p>${data.message}</p>`;
    }

    const fullHtml = `
        <div style="${baseStyle}">
            <div style="${headerStyle}">
                <h1 style="margin:0; font-size: 24px;">AI Placement Pro</h1>
            </div>
            <div style="${contentStyle}">
                ${body}
            </div>
            <div style="${footerStyle}">
                &copy; ${new Date().getFullYear()} AI Placement Training System. All rights reserved.
            </div>
        </div>
    `;

    return { subject, html: fullHtml };
};
