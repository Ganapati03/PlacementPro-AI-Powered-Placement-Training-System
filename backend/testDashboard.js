import axios from 'axios';

const testDashboard = async () => {
  try {
    console.log("Logging in as student@demo.com...");
    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'student@demo.com',
      password: 'password123'
    });
    const token = loginRes.data.token;

    console.log("Fetching Dashboard...");
    const dashRes = await axios.get('http://localhost:5000/api/dashboard/student', {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log("--- API DATA CHECK ---");
    console.log("Upcoming Exams Count:", dashRes.data.upcomingExams.length);
    console.log("Upcoming Exams:", dashRes.data.upcomingExams);
    console.log("Weekly Performance:", JSON.stringify(dashRes.data.weeklyPerformance, null, 2));

  } catch (error) {
    console.error("Test Failed:", error.message);
  }
};

testDashboard();
 