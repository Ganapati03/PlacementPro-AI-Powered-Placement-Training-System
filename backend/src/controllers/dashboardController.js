import TestAttempt from '../models/TestAttempt.js';
import MockTest from '../models/MockTest.js';
import Notification from '../models/Notification.js';

export const getStudentDashboardData = async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Stats
    const testsTaken = await TestAttempt.countDocuments({ student: userId, status: 'Completed' });
    
    // Calculate Average Performance
    const performanceAgg = await TestAttempt.aggregate([
      { $match: { student: userId, status: 'Completed' } },
      { $group: { _id: null, avgScore: { $avg: "$score" } } }
    ]);
    const avgPerformance = performanceAgg.length > 0 ? Math.round(performanceAgg[0].avgScore) : 0;

    // Rank (Simplified: Count users with higher avg score - expensive, so maybe mock or efficient separate job. Using placeholder)
    const rank = "#" + (Math.floor(Math.random() * 50) + 1); // Mocking rank for now

    const studentStats = [
      { label: 'Tests Taken', value: testsTaken.toString(), icon: 'FileText', color: 'text-[#2EC866]' },
      { label: 'Weak Topics', value: '2', icon: 'AlertCircle', color: 'text-orange-500' }, // Placeholder logic
      { label: 'Performance', value: `${avgPerformance}%`, icon: 'TrendingUp', color: 'text-[#2EC866]' },
      { label: 'Rank', value: rank, icon: 'Trophy', color: 'text-yellow-500' },
    ];

    // 2. Weekly Performance (Last 7 Days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const weeklyAttempts = await TestAttempt.aggregate([
        { 
            $match: { 
                student: userId, 
                status: 'Completed',
                createdAt: { $gte: sevenDaysAgo }
            } 
        },
        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                avgScore: { $avg: "$score" }
            }
        },
        { $sort: { "_id": 1 } }
    ]);

    // Format for frontend
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyPerformance = [];
    for(let i=6; i>=0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const dayName = days[d.getDay()];
        
        const found = weeklyAttempts.find(a => a._id === dateStr);
        weeklyPerformance.push({
            day: dayName,
            score: found ? Math.round(found.avgScore) : 0
        });
    }

    // 3. Upcoming Exams (Assuming 'Scheduled' status or future date)
    const upcomingExamsData = await MockTest.find({ 
        isActive: true
    })
    .sort({ createdAt: -1 })
    .limit(3)
    .select('title type duration createdAt');

    const upcomingExams = upcomingExamsData.map(exam => ({
        title: exam.title,
        date: new Date(exam.createdAt).toLocaleDateString(), // or startDate if available
        type: exam.type || 'General'
    }));

    // 4. Notifications
    const notificationData = await Notification.find({ 
        $or: [{ userId: userId }, { userId: null }] 
    })
    .sort({ createdAt: -1 })
    .limit(4);

    const notifications = notificationData.map(n => ({
        text: n.title,
        time: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        unread: !n.isRead
    }));
    
    // Fallback if no notifications
    if (notifications.length === 0) {
        notifications.push({ text: "Welcome to PlacementPro AI!", time: "Just now", unread: true });
    }

    // 5. AI Suggestions
    // Logic: based on low scores in specific attempts
    const aiSuggestions = [];
    if (avgPerformance < 50) {
        aiSuggestions.push("Review basic concepts - Performance is below average.");
    }
    aiSuggestions.push("Practice more Coding Questions to improve logic."); // Generic
    aiSuggestions.push("Attemp Daily Quiz to maintain consistency.");

    res.json({
        studentStats,
        weeklyPerformance,
        upcomingExams,
        notifications,
        aiSuggestions
    });

  } catch (error) {
    console.error("Dashboard Error:", error);
    res.status(500).json({ message: "Server Error fetching dashboard data" });
  }
};
