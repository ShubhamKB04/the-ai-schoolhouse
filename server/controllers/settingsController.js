import UserPreference, {
  PREFERRED_LANGUAGES,
  TEACHER_PERSONALITIES,
  THEMES,
  FONT_SIZES,
  READING_MODES,
  DEFAULT_PREFERENCES,
} from "../models/UserPreference.js";

// Fields a client is ever allowed to write. Anything else in the request
// body is silently ignored — never trusted or persisted.
const EDITABLE_FIELDS = [
  "preferredLanguage",
  "teacherPersonality",
  "theme",
  "fontSize",
  "readingMode",
];

const FIELD_VALIDATORS = {
  preferredLanguage: PREFERRED_LANGUAGES,
  teacherPersonality: TEACHER_PERSONALITIES,
  theme: THEMES,
  fontSize: FONT_SIZES,
  readingMode: READING_MODES,
};

const buildSettingsResponse = (preference) => ({
  userId: preference.userId,
  preferredLanguage: preference.preferredLanguage,
  teacherPersonality: preference.teacherPersonality,
  theme: preference.theme,
  fontSize: preference.fontSize,
  readingMode: preference.readingMode,
  createdAt: preference.createdAt,
  updatedAt: preference.updatedAt,
});

// Every user has exactly one preferences document. If it doesn't exist yet
// (first-ever visit to Settings), create one with defaults instead of
// erroring — this is the natural "first load" experience.
const getOrCreatePreference = async (userId) => {
  let preference = await UserPreference.findOne({ userId });

  if (!preference) {
    preference = await UserPreference.create({ userId, ...DEFAULT_PREFERENCES });
  }

  return preference;
};

// Validates a raw request body against EDITABLE_FIELDS + their allowed enum
// values. Returns { errors, sanitized } — never trusts the body directly.
const validateAndSanitizeBody = (body) => {
  const errors = [];
  const sanitized = {};

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { errors: ["Request body must be a JSON object."], sanitized };
  }

  const providedKeys = Object.keys(body).filter((key) => EDITABLE_FIELDS.includes(key));

  if (providedKeys.length === 0) {
    errors.push(
      `Request body must include at least one of: ${EDITABLE_FIELDS.join(", ")}.`
    );
    return { errors, sanitized };
  }

  for (const key of providedKeys) {
    const value = body[key];
    const allowedValues = FIELD_VALIDATORS[key];

    if (typeof value !== "string" || !allowedValues.includes(value)) {
      errors.push(`"${key}" must be one of: ${allowedValues.join(", ")}.`);
      continue;
    }

    sanitized[key] = value;
  }

  return { errors, sanitized };
};

// @desc    Load the authenticated student's preferences (auto-creates
//          defaults on first access)
// @route   GET /api/settings
// @access  Private
export const getSettings = async (req, res, next) => {
  try {
    const preference = await getOrCreatePreference(req.user._id);

    return res.status(200).json({
      success: true,
      settings: buildSettingsResponse(preference),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update one or more of the authenticated student's preferences
// @route   PUT /api/settings
// @access  Private
export const updateSettings = async (req, res, next) => {
  try {
    const { errors, sanitized } = validateAndSanitizeBody(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid preferences payload.",
        errors,
      });
    }

    // Ensures a document exists (first-time updaters included) before
    // applying the partial update.
    await getOrCreatePreference(req.user._id);

    const preference = await UserPreference.findOneAndUpdate(
      { userId: req.user._id },
      { $set: sanitized },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Preferences updated successfully.",
      settings: buildSettingsResponse(preference),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset the authenticated student's preferences to defaults
// @route   POST /api/settings/reset
// @access  Private
export const resetSettings = async (req, res, next) => {
  try {
    const preference = await UserPreference.findOneAndUpdate(
      { userId: req.user._id },
      { $set: DEFAULT_PREFERENCES },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Preferences reset to defaults.",
      settings: buildSettingsResponse(preference),
    });
  } catch (error) {
    next(error);
  }
};