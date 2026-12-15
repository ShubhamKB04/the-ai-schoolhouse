import mongoose from "mongoose";



const keyConceptSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    explanation: { type: String, default: "" },
  },
  { _id: false }
);

const definitionSchema = new mongoose.Schema(
  {
    term: { type: String, default: "" },
    definition: { type: String, default: "" },
  },
  { _id: false }
);

const flashcardSchema = new mongoose.Schema(
  {
    question: { type: String, default: "" },
    answer: { type: String, default: "" },
  },
  { _id: false }
);

const studyMaterialSchema = new mongoose.Schema(
  {
    summary: { type: String, default: "" },
    chapterOverview: { type: String, default: "" },
    simpleExplanation: { type: String, default: "" },
    keyConcepts: { type: [keyConceptSchema], default: [] },
    importantDefinitions: { type: [definitionSchema], default: [] },
    examPoints: { type: [String], default: [] },
    flashcards: { type: [flashcardSchema], default: [] },
  },
  { _id: false }
);

// --- Phase 11.3 Part 1A: AI Notes ---
const formulaSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    formula: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { _id: false }
);

const notesSchema = new mongoose.Schema(
  {
    shortNotes: { type: String, default: "" },
    importantPoints: { type: [String], default: [] },
    definitions: { type: [definitionSchema], default: [] },
    formulaList: { type: [formulaSchema], default: [] },
    keyConcepts: { type: [keyConceptSchema], default: [] },
    examRevisionNotes: { type: [String], default: [] },
  },
  { _id: false }
);
// --- End Phase 11.3 Part 1A ---

const bookSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    storedName: {
      type: String,
      required: true,
      unique: true,
    },
    filePath: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      enum: ["pdf", "docx", "txt"],
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ["uploaded", "processing", "completed", "failed"],
      default: "uploaded",
    },
    extractedText: {
      type: String,
      default: "",
    },
    textChunks: {
      type: [String],
      default: [],
    },
    totalCharacters: {
      type: Number,
      default: 0,
    },
    totalWords: {
      type: Number,
      default: 0,
    },
    totalChunks: {
      type: Number,
      default: 0,
    },
    processingError: {
      type: String,
      default: "",
    },
    processedAt: {
      type: Date,
      default: null,
    },

      studyMaterial: {
      type: studyMaterialSchema,
      default: () => ({}),
    },
    studyMaterialStatus: {
      type: String,
      enum: ["not_generated", "generating", "completed", "failed"],
      default: "not_generated",
    },
    studyMaterialError: {
      type: String,
      default: "",
    },
    studyMaterialGeneratedAt: {
      type: Date,
      default: null,
    },

    // --- Phase 11.3 Part 1A: AI Notes ---
    notes: {
      type: notesSchema,
      default: () => ({}),
    },
    notesStatus: {
      type: String,
      enum: ["not_generated", "generating", "completed", "failed"],
      default: "not_generated",
    },
    notesError: {
      type: String,
      default: "",
    },
    notesGeneratedAt: {
      type: Date,
      default: null,
    },
    // --- End Phase 11.3 Part 1A ---
  },
  { timestamps: true }
);

bookSchema.index({ user: 1, createdAt: -1 });

const Book = mongoose.model("Book", bookSchema);

export default Book;