import asyncHandler from 'express-async-handler';
import ProctorLog from '../models/ProctorLog.js';

// @desc    Log proctor event
// @route   POST /api/proctor/log
const logProctorEvent = asyncHandler(async (req, res) => {
    // Broadcast via socket.io to admin
    const { action, details, examId } = req.body;
    
    // Log to DB
    let logEntry = await ProctorLog.findOne({ student: req.user.id, examId });
    if (!logEntry) {
        logEntry = await ProctorLog.create({
            student: req.user.id,
            examId,
            logs: []
        });
    }

    logEntry.logs.push({ action, details });
    logEntry.overallCheatScore += 10; // Simple logic
    await logEntry.save();

    // Alert admin if socket is available
    if (req.io) {
        req.io.to('admin_room').emit('cheat_alert', {
            studentId: req.user.id,
            studentName: req.user.name,
            action,
            examId
        });
    }

    res.json({ status: 'Logged' });
});

export { logProctorEvent };
