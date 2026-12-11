const profileModel = require("../models/profile-model");

exports.getProfile = async (userId) => {
    const user = await profileModel.getUserById(userId);
    const studyStats = await profileModel.getStudyStats(userId);
    const deckStats = await profileModel.getDeckStats(userId);
    const activityDays = await profileModel.getActivityDays(userId);
    const favoriteMode = await profileModel.getFavoriteMode(userId);
    const friends = await profileModel.getFriends(userId);
    const dates = await profileModel.getActivityDates(userId);

    return {
        user,
        stats: {
            ...studyStats,
            ...deckStats,
            activeDays: activityDays,
            favoriteMode,
            streak: calculateStreak(dates),
            weekActivity: weekActivity(dates)
        },
        friends
    };
};

exports.recordActivity = (userId) => profileModel.recordActivity(userId);

exports.updateProfile = async (userId, profileData) => {
    return profileModel.updateProfile(
        userId,
        profileData
    );
};

function toKey(d) {
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
}

// Consecutive days ending today (or yesterday, so the streak
// doesn't show 0 before the user has studied today)
function calculateStreak(dates) {
    const set = new Set(dates);
    const cursor = new Date();
    if (!set.has(toKey(cursor))) cursor.setDate(cursor.getDate() - 1);

    let streak = 0;
    while (set.has(toKey(cursor))) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
}

// [Sun..Sat] of the current week -> true/false
function weekActivity(dates) {
    const set = new Set(dates);
    const start = new Date();
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return set.has(toKey(d));
    });
}