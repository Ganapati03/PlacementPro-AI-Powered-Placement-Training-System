
import axios from 'axios';

// Configuration
const API_URL = 'http://localhost:5000/api';
const LOG_Step = (step, msg) => console.log(`\n[STEP ${step}] ${msg}`);
const LOG_Success = (msg) => console.log(`✅ ${msg}`);
const LOG_Error = (msg, err) => {
    console.error(`❌ ${msg}`);
    if (err.response) {
        console.error(`Status: ${err.response.status}`);
        console.error(`Data:`, err.response.data);
    } else {
        console.error(err.message);
    }
    process.exit(1); 
};

// Global State
let companyToken = '';
let studentToken = '';
let studentId = '';
let jobId = '';
let applicationId = '';

const runTest = async () => {
    try {
        console.log('🚀 Starting Backend Feature Test Script...\n');

        // ==========================================
        // 1. Auth & Setup
        // ==========================================
        LOG_Step(1, 'Registering/Logging in Company Admin');
        try {
            // Try login first (Simulate existing flow) or Register if needed.
            // For test stability, let's try to register a unique user each time or use specific test credentials
            const uniqueSuffix = Date.now().toString().slice(-4);
            
            // 1.1 Register Company Admin
            const companyData = {
                name: `Test Admin ${uniqueSuffix}`,
                email: `admin${uniqueSuffix}@test.com`,
                password: 'password123',
                role: 'company_admin',
                companyName: `Test Company ${uniqueSuffix}` 
                // Note: companyName creation logic depends on authController implementation. 
                // If authController doesn't create company automatically, we might need to manually create one or use existing.
                // Assuming standard register creates user. If User needs to be linked to company manually, this test might fail if logic isn't there.
                // Fallback: Use a known seed user concept or assume register handles it.
            };
            
            // Let's assume we need to seed a company first or auth creates it?
            // Actually, usually Company Admin is created BY Super Admin or has a separate flow.
            // Simplified: Login as a pre-existing Company Admin if possible, or skip to Student if this is too complex.
            // Let's try to Register specific user.
            
            const authRes = await axios.post(`${API_URL}/auth/register`, companyData);
            companyToken = authRes.data.token;
            // Link a company if not linked (Mocking logic if needed)
            // If the backend doesn't auto-create company, we might need to hit /api/company stats to fail fast.
             LOG_Success(`Company Admin Registered: ${companyData.email}`);
             
             // Create Company Profile if needed (Simulated)
             // We might need to manually inject company ID if register doesn't do it.
             // Checking if user has company...
             
        } catch (error) {
           // If user exists, try login
           if (error.response?.data?.message === 'User already exists') {
               // Handle login... for now let's hope unique email works.
               LOG_Error('User already exists (unexpected for unique email)', error);
           } else {
               LOG_Error('Failed to Register Company Admin', error);
           }
        }

        // ==========================================
        // 2. Job Management (Company Side)
        // ==========================================
        LOG_Step(2, 'Posting a Job');
        // First we need to ensure we have a Company ID.
        // Let's Create a Company Record if we can (Assuming there is an endpoint or we mock it).
        // If the system requires Admin to create Company first, this test step checks that dependency.
        
        // Debug: Check if we have company
        try {
            await axios.get(`${API_URL}/company/stats`, { headers: { Authorization: `Bearer ${companyToken}` } });
        } catch (e) {
            // If failed, maybe we need to create a company?
            // Assuming we might fail here if register didn't auto-link. 
            // We will proceed hoping for the best or implement "Create Company" if endpoint exists.
            console.log("⚠️  Company Stats failed (Expected if new user has no company). Continuing...");
        }

        const jobData = {
            role: 'Junior AI Engineer',
            description: 'Test Job Description for Feature Validation',
            skills: ['Python', 'React', 'MongoDB'],
            location: 'Remote',
            type: 'Full-time',
            salary: '20LPA',
            requirements: 'Good testing skills'
        };

        const jobRes = await axios.post(`${API_URL}/company/jobs`, jobData, {
            headers: { Authorization: `Bearer ${companyToken}` }
        });
        jobId = jobRes.data._id;
        LOG_Success(`Job Posted! ID: ${jobId}`);


        // ==========================================
        // 3. Student Flow
        // ==========================================
        LOG_Step(3, 'Registering Student');
        const studentSuffix = Date.now().toString().slice(-4);
        const studentData = {
            name: `Test Student ${studentSuffix}`,
            email: `student${studentSuffix}@test.com`,
            password: 'password123',
            role: 'student',
            skills: ['Python', 'React']
        };
        const studentAuth = await axios.post(`${API_URL}/auth/register`, studentData);
        studentToken = studentAuth.data.token;
        studentId = studentAuth.data._id;
        LOG_Success(`Student Registered: ${studentData.email}`);

        LOG_Step(4, 'Student Applying for Job');
        const applyRes = await axios.post(`${API_URL}/jobs/${jobId}/apply`, {}, {
            headers: { Authorization: `Bearer ${studentToken}` }
        });
        applicationId = applyRes.data._id;
        LOG_Success(`Applied! App ID: ${applicationId}`);


        // ==========================================
        // 4. Hiring Flow (Company Side)
        // ==========================================
        LOG_Step(5, 'Shortlisting Student');
        // We need the application ID. The previous step returned it.
        // Company updates status to 'shortlisted'
        const updateRes = await axios.put(`${API_URL}/company/applications/${applicationId}`, {
            status: 'shortlisted',
            emailSubject: 'You are Shortlisted!',
            emailBody: 'Congratulations...'
        }, {
            headers: { Authorization: `Bearer ${companyToken}` }
        });
        LOG_Success(`Application Status Updated to: ${updateRes.data.status}`);


        // ==========================================
        // 5. Verification (Notifications & Analytics)
        // ==========================================
        LOG_Step(6, 'Verifying Student Notification');
        const notifRes = await axios.get(`${API_URL}/notifications`, {
            headers: { Authorization: `Bearer ${studentToken}` }
        });
        
        const hasNotification = notifRes.data.some(n => n.title.includes('Application Status') || n.title.includes('Shortlisted'));
        if (hasNotification) {
            LOG_Success(`Notification Found! Count: ${notifRes.data.length}`);
             console.log(`   Sample: ${notifRes.data[0].title}`);
        } else {
            LOG_Error('No relevant notification found for student.', { message: 'Notification missing' });
        }


        LOG_Step(7, 'Checking Analytics (Rank/PRS)');
        const analyticsRes = await axios.get(`${API_URL}/student/performance`, {
            headers: { Authorization: `Bearer ${studentToken}` }
        });
        
        console.log('Analytics Response:', JSON.stringify(analyticsRes.data, null, 2));

        if (analyticsRes.data.prs !== undefined && analyticsRes.data.prs !== null) {
            LOG_Success(`PRS Score Loaded: ${analyticsRes.data.prs}`);
            LOG_Success(`Rank Displayed: ${analyticsRes.data.keyMetrics.bestRank}`);
        } else {
            LOG_Error('PRS Score missing in analytics', { message: 'Analytics data incomplete' });
        }
        
        console.log('\n✅✅✅ ALL TESTS PASSED SUCCESSFULLY! ✅✅✅');

    } catch (error) {
        LOG_Error('Test Execution Failed', error);
    }
};

runTest();
