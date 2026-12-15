import StudyStreak from "../models/StudyStreak.js";

const ALLOWED_ACTIVITIES = ["study_room", "flashcards", "quiz", "ask_ai"];

const isSameDay = (d1, d2) => {
  if (!d1 || !d2) return false;
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
};

const isYesterday = (lastDate, today) => {
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  return isSameDay(lastDate, yesterday);
};

const getOrCreateStreak = async (userId) => {
  let streak = await StudyStreak.findOne({ userId });
  if (!streak) {
    streak = await StudyStreak.create({ userId });
  }
  return streak;
};

const resetDailyCountersIfNewDay = (streak, today) => {
  if (!streak.goalDate || !isSameDay(streak.goalDate, today)) {
    streak.studyMinutesToday = 0;
    streak.flashcardsToday = 0;
    streak.goalDate = today;
  }
};

const calculateProgress = (streak) => {
  if (streak.dailyGoalType === "flashcards") {
    return Math.min(
      100,
      Math.round((streak.flashcardsToday / streak.dailyGoalTarget) * 100)
    );
  }
  return Math.min(
    100,
    Math.round((streak.studyMinutesToday / streak.dailyGoalTarget) * 100)
  );
};

const sanitizeStreakForClient = (streak) => ({
  currentStreak: streak.currentStreak,
  longestStreak: streak.longestStreak,
  lastStudyDate: streak.lastStudyDate,
  dailyGoal: {
    type: streak.dailyGoalType,
    target: streak.dailyGoalTarget,
    completedToday:
      streak.dailyGoalType === "flashcards"
        ? streak.flashcardsToday
        : streak.studyMinutesToday,
    progress: calculateProgress(streak),
  },
});

// @desc    Get current streak + daily goal info
// @route   GET /api/streak
// @access  Private
export const getStreak = async (req, res, next) => {
  try {
    const streak = await getOrCreateStreak(req.user._id);

    const today = new Date();
    resetDailyCountersIfNewDay(streak, today);
    await streak.save();

    return res.status(200).json({
      success: true,
      streak: sanitizeStreakForClient(streak),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update streak when student does a study activity
//          (frontend calls this whenever user uses Study Room /
//          Flashcards / Quiz / Ask Mr AI)
// @route   PATCH /api/streak/update
// @access  Private
export const updateStreak = async (req, res, next) => {
  try {
    const {
      activityType,
      minutesStudied,
      flashcardsStudied,
      dailyGoalType,
      dailyGoalTarget,
    } = req.body;

    if (activityType && !ALLOWED_ACTIVITIES.includes(activityType)) {
      return res.status(400).json({
        success: false,
        message: "activityType must be one of: study_room, flashcards, quiz, ask_ai.",
      });
    }

    const streak = await getOrCreateStreak(req.user._id);
    const today = new Date();

    // Reset "today" counters if this is a new calendar day
    resetDailyCountersIfNewDay(streak, today);

    // ---- Streak calculation ----
    if (activityType) {
      if (!streak.lastStudyDate) {
        streak.currentStreak = 1;
      } else if (isSameDay(streak.lastStudyDate, today)) {
        // already studied today, streak stays the same
      } else if (isYesterday(streak.lastStudyDate, today)) {
        streak.currentStreak += 1;
      } else {
        // missed a day (or more) -> reset
        streak.currentStreak = 1;
      }

      if (streak.currentStreak > streak.longestStreak) {
        streak.longestStreak = streak.currentStreak;
      }

      streak.lastStudyDate = today;
    }

    // ---- Daily goal progress ----
    if (typeof minutesStudied === "number" && minutesStudied > 0) {
      streak.studyMinutesToday += minutesStudied;
    }

    if (typeof flashcardsStudied === "number" && flashcardsStudied > 0) {
      streak.flashcardsToday += flashcardsStudied;
    }

    // ---- Optional: allow updating the goal itself ----
    if (dailyGoalType && ["time", "flashcards"].includes(dailyGoalType)) {
      streak.dailyGoalType = dailyGoalType;
      if (!dailyGoalTarget) {
        streak.dailyGoalTarget = dailyGoalType === "flashcards" ? 20 : 30;
      }
    }

    if (typeof dailyGoalTarget === "number" && dailyGoalTarget > 0) {
      streak.dailyGoalTarget = dailyGoalTarget;
    }

    await streak.save();

    return res.status(200).json({
      success: true,
      streak: sanitizeStreakForClient(streak),
    });
  } catch (error) {
    next(error);
  }
};