#!/usr/bin/env node

/**
 * Comprehensive test script for Email Template Selection feature
 * Tests the complete workflow from template selection to email sending
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';
const FRONTEND_URL = 'http://localhost:3000';

// Test configuration
const TEST_CONFIG = {
    // You'll need to replace this with a valid admin token
    adminToken: 'YOUR_ADMIN_TOKEN_HERE',
    testEmail: 'test@example.com',
    testStudent: {
        name: 'Test Student',
        email: 'test@example.com',
        department: 'CSE',
        year: '4',
        batch: 'Year 4'
    }
};

class EmailFeatureTester {
    constructor() {
        this.results = [];
        this.headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${TEST_CONFIG.adminToken}`
        };
    }

    async runTest(testName, testFn) {
        console.log(`\n🧪 Running: ${testName}`);
        try {
            const result = await testFn();
            this.results.push({ test: testName, status: 'PASS', result });
            console.log(`✅ PASS: ${testName}`);
            return result;
        } catch (error) {
            this.results.push({ test: testName, status: 'FAIL', error: error.message });
            console.log(`❌ FAIL: ${testName} - ${error.message}`);
            return null;
        }
    }

    async testBackendConnectivity() {
        const response = await fetch(`${BASE_URL}/../`);
        if (!response.ok) throw new Error(`Backend not accessible: ${response.status}`);
        return 'Backend is running';
    }

    async testFrontendConnectivity() {
        const response = await fetch(FRONTEND_URL);
        if (!response.ok) throw new Error(`Frontend not accessible: ${response.status}`);
        return 'Frontend is running';
    }

    async testEmailTemplatesEndpoint() {
        const response = await fetch(`${BASE_URL}/templates`, {
            headers: this.headers
        });
        
        if (!response.ok) {
            throw new Error(`Templates endpoint failed: ${response.status}`);
        }
        
        const templates = await response.json();
        if (!Array.isArray(templates)) {
            throw new Error('Templates response is not an array');
        }
        
        return `Found ${templates.length} email templates`;
    }

    async testEmailTargetsEndpoint() {
        const response = await fetch(`${BASE_URL}/admin/students/email-targets`, {
            headers: this.headers
        });
        
        if (!response.ok) {
            throw new Error(`Email targets endpoint failed: ${response.status}`);
        }
        
        const students = await response.json();
        if (!Array.isArray(students)) {
            throw new Error('Email targets response is not an array');
        }
        
        return `Found ${students.length} students for email targeting`;
    }

    async testBulkEmailEndpoint() {
        const testPayload = {
            recipients: [TEST_CONFIG.testStudent],
            subject: 'Test Email with {{student_name}}',
            message: 'Hello {{student_name}}, this is a test from {{department}} department.',
            templateId: null
        };

        const response = await fetch(`${BASE_URL}/admin/send-bulk-email`, {
            method: 'POST',
            headers: this.headers,
            body: JSON.stringify(testPayload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Bulk email endpoint failed: ${response.status} - ${errorText}`);
        }

        const result = await response.json();
        return `Bulk email test successful: ${result.message}`;
    }

    async testPlaceholderReplacement() {
        // Test the placeholder replacement logic directly
        const { processTemplate } = await import('./backend/src/services/emailService.js');
        
        const template = 'Hello {{student_name}} from {{department}}! Your batch is {{batch}}.';
        const studentData = {
            name: 'John Doe',
            department: 'Computer Science',
            batch: 'Year 4'
        };
        
        const result = processTemplate(template, studentData);
        const expected = 'Hello John Doe from Computer Science! Your batch is Year 4.';
        
        if (result !== expected) {
            throw new Error(`Placeholder replacement failed. Expected: "${expected}", Got: "${result}"`);
        }
        
        return 'Placeholder replacement working correctly';
    }

    async runAllTests() {
        console.log('🚀 Starting Email Template Selection Feature Tests\n');
        console.log('=' .repeat(60));

        // Test 1: Basic connectivity
        await this.runTest('Backend Connectivity', () => this.testBackendConnectivity());
        await this.runTest('Frontend Connectivity', () => this.testFrontendConnectivity());

        // Test 2: API endpoints
        await this.runTest('Email Templates API', () => this.testEmailTemplatesEndpoint());
        await this.runTest('Email Targets API', () => this.testEmailTargetsEndpoint());

        // Test 3: Core functionality
        await this.runTest('Placeholder Replacement', () => this.testPlaceholderReplacement());
        
        // Test 4: Integration (only if token is provided)
        if (TEST_CONFIG.adminToken !== 'YOUR_ADMIN_TOKEN_HERE') {
            await this.runTest('Bulk Email API', () => this.testBulkEmailEndpoint());
        } else {
            console.log('\n⚠️  Skipping bulk email test - no admin token provided');
        }

        // Summary
        this.printSummary();
    }

    printSummary() {
        console.log('\n' + '=' .repeat(60));
        console.log('📊 TEST SUMMARY');
        console.log('=' .repeat(60));

        const passed = this.results.filter(r => r.status === 'PASS').length;
        const failed = this.results.filter(r => r.status === 'FAIL').length;

        console.log(`✅ Passed: ${passed}`);
        console.log(`❌ Failed: ${failed}`);
        console.log(`📈 Success Rate: ${Math.round((passed / this.results.length) * 100)}%`);

        if (failed > 0) {
            console.log('\n❌ Failed Tests:');
            this.results
                .filter(r => r.status === 'FAIL')
                .forEach(r => console.log(`   - ${r.test}: ${r.error}`));
        }

        console.log('\n🎯 Feature Status:');
        if (failed === 0) {
            console.log('✅ Email Template Selection feature is FULLY FUNCTIONAL!');
        } else if (passed > failed) {
            console.log('⚠️  Email Template Selection feature is MOSTLY FUNCTIONAL with minor issues');
        } else {
            console.log('❌ Email Template Selection feature needs attention');
        }

        console.log('\n📝 Next Steps:');
        console.log('1. Test with real admin credentials');
        console.log('2. Verify email delivery in production');
        console.log('3. Test with actual student data');
        console.log('4. Verify college admin access control');
    }
}

// Run the tests
const tester = new EmailFeatureTester();
tester.runAllTests().catch(console.error);