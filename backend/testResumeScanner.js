// Test script to verify Resume Scanner API endpoints
// Run with: node testResumeScanner.js

import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

const API_URL = 'http://localhost:5000/api';
let authToken = '';

// Test user credentials (update with actual test student credentials)
const TEST_USER = {
    email: 'student@test.com',
    password: 'password123'
};

console.log('🧪 Resume Scanner API Test Suite\n');

// Helper function to login
async function login() {
    try {
        console.log('1️⃣ Testing Login...');
        const response = await axios.post(`${API_URL}/auth/login`, TEST_USER);
        authToken = response.data.token;
        console.log('✅ Login successful\n');
        return true;
    } catch (error) {
        console.error('❌ Login failed:', error.response?.data?.message || error.message);
        return false;
    }
}

// Test resume upload (requires a test PDF file)
async function testResumeUpload() {
    try {
        console.log('2️⃣ Testing Resume Upload & Analysis...');
        
        // Check if test resume exists
        const testResumePath = path.join(process.cwd(), 'test-resume.pdf');
        if (!fs.existsSync(testResumePath)) {
            console.log('⚠️  No test-resume.pdf found. Please add a test PDF resume to the backend directory.');
            console.log('   Skipping upload test.\n');
            return false;
        }

        const formData = new FormData();
        formData.append('resume', fs.createReadStream(testResumePath));

        const response = await axios.post(`${API_URL}/resume/upload`, formData, {
            headers: {
                ...formData.getHeaders(),
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.data.success) {
            console.log('✅ Resume uploaded and analyzed successfully!');
            console.log('   ATS Score:', response.data.resume.atsScore);
            console.log('   Content Score:', response.data.resume.analysis.contentScore);
            console.log('   Format Score:', response.data.resume.analysis.formatScore);
            console.log('   Keyword Score:', response.data.resume.analysis.keywordScore);
            console.log('   Strengths:', response.data.resume.analysis.strengths.length, 'items');
            console.log('   Improvements:', response.data.resume.analysis.improvements.length, 'items');
            console.log('   Missing Keywords:', response.data.resume.analysis.missingKeywords.length, 'items\n');
            return response.data.resume.id;
        }
    } catch (error) {
        console.error('❌ Resume upload failed:', error.response?.data?.message || error.message);
        console.error('   Full error:', error.response?.data || error.message, '\n');
        return false;
    }
}

// Test get resume history
async function testGetHistory() {
    try {
        console.log('3️⃣ Testing Get Resume History...');
        const response = await axios.get(`${API_URL}/resume/history`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.data.success) {
            console.log('✅ Resume history retrieved successfully!');
            console.log('   Total resumes:', response.data.resumes.length, '\n');
            return true;
        }
    } catch (error) {
        console.error('❌ Get history failed:', error.response?.data?.message || error.message, '\n');
        return false;
    }
}

// Test get specific resume
async function testGetResume(resumeId) {
    if (!resumeId) {
        console.log('⚠️  No resume ID available. Skipping get resume test.\n');
        return false;
    }

    try {
        console.log('4️⃣ Testing Get Specific Resume...');
        const response = await axios.get(`${API_URL}/resume/${resumeId}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.data.success) {
            console.log('✅ Resume retrieved successfully!');
            console.log('   File Name:', response.data.resume.fileName);
            console.log('   ATS Score:', response.data.resume.atsScore, '\n');
            return true;
        }
    } catch (error) {
        console.error('❌ Get resume failed:', error.response?.data?.message || error.message, '\n');
        return false;
    }
}

// Test delete resume
async function testDeleteResume(resumeId) {
    if (!resumeId) {
        console.log('⚠️  No resume ID available. Skipping delete test.\n');
        return false;
    }

    try {
        console.log('5️⃣ Testing Delete Resume...');
        const response = await axios.delete(`${API_URL}/resume/${resumeId}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.data.success) {
            console.log('✅ Resume deleted successfully!\n');
            return true;
        }
    } catch (error) {
        console.error('❌ Delete resume failed:', error.response?.data?.message || error.message, '\n');
        return false;
    }
}

// Run all tests
async function runTests() {
    console.log('Starting Resume Scanner API Tests...\n');
    console.log('Make sure:');
    console.log('- Backend server is running on port 5000');
    console.log('- MongoDB is connected');
    console.log('- Test student account exists');
    console.log('- (Optional) test-resume.pdf exists in backend directory\n');
    console.log('─'.repeat(50), '\n');

    // Run tests sequentially
    const loginSuccess = await login();
    if (!loginSuccess) {
        console.log('\n❌ Tests aborted due to login failure');
        return;
    }

    const resumeId = await testResumeUpload();
    await testGetHistory();
    await testGetResume(resumeId);
    
    // Uncomment to test delete (will remove the uploaded resume)
    // await testDeleteResume(resumeId);

    console.log('─'.repeat(50));
    console.log('\n✅ Test suite completed!\n');
    console.log('Note: To test the full upload functionality, add a test-resume.pdf file to the backend directory.\n');
}

// Run the tests
runTests().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
