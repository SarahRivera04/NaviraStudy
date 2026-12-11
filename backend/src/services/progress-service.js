const db = require("../config/db").promise();

const TABLE = "study_sessions";
const DURATION_IS_SECONDS = true;
const MONTHLY_GOAL_MINUTES = 600;

const pad = n => String(n).padStart(2, "0");
const fmt = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toMinutes = v => {
    const m = DURATION_IS_SECONDS ? v / 60 : v;
    return v > 0 ? Math.max(1, Math.round(m)) : 0;
};

async function getProgress(userId) {
    const now = new Date();

    const [dayRows] = await db.query(
        `SELECT DISTINCT DATE_FORMAT(completed_at, '%Y-%m-%d') AS day
         FROM ${TABLE}
         WHERE user_id = ? AND completed_at >= DATE_SUB(CURDATE(), INTERVAL 365 DAY)`,
        [userId]
    );
    const days = new Set(dayRows.map(r => r.day));

    const cursor = new Date(now);
    if (!days.has(fmt(cursor))) cursor.setDate(cursor.getDate() - 1);
    let streak = 0;
    while (days.has(fmt(cursor))) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
    }

    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    const weekActivity = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + i);
        return days.has(fmt(d));
    });

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    // days studied this month (for the gold ring)
    const monthPrefix = fmt(now).slice(0, 7);
    const studiedDays = [...days].filter(d => d.startsWith(monthPrefix)).length;
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    const [rows] = await db.query(
        `SELECT activity_type, SUM(duration) AS total, COUNT(*) AS sessions
         FROM ${TABLE}
         WHERE user_id = ? AND completed_at >= ? AND completed_at < ?
         GROUP BY activity_type
         ORDER BY total DESC`,
        [userId, fmt(monthStart), fmt(nextMonth)]
    );

    const rawTotal = rows.reduce((sum, r) => sum + Number(r.total), 0);

    const breakdown = rows.map(r => ({
        type: r.activity_type,
        minutes: toMinutes(Number(r.total)),
        sessions: r.sessions,
        percent: rawTotal ? Math.round((Number(r.total) / rawTotal) * 100) : 0
    }));

    return {
        studiedDays,
        daysInMonth,
        streak,
        weekActivity,
        monthName: now.toLocaleString("en-US", { month: "long" }),
        totalMinutes: toMinutes(rawTotal),
        goalMinutes: MONTHLY_GOAL_MINUTES,
        breakdown
    };
}

module.exports = { getProgress };