import PDFDocument from "pdfkit";
import fs from "fs";
import { mkdir, unlink } from "fs/promises";
import path from "path";
import os from "os";
import crypto from "crypto";

// --- Theme (mirrors the app's Tailwind amber/stone palette) ---
const AMBER = "#B45309";
const AMBER_LIGHT = "#D97706";
const STONE_900 = "#1C1917";
const STONE_700 = "#44403C";
const STONE_500 = "#78716C";
const STONE_300 = "#D6D3D1";
const GREEN = "#15803D";
const RED = "#B91C1C";

const PAGE_MARGINS = { top: 60, bottom: 60, left: 55, right: 55 };
const TEMP_DIR = path.join(os.tmpdir(), "ai-schoolhouse-pdfs");

// --- Filename safety: never trust user-supplied text as a raw file path ---
const sanitizeFileNamePart = (text) => {
  const cleaned = (typeof text === "string" ? text : "")
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
  return cleaned || "document";
};

const formatDate = (date) =>
  new Date(date || Date.now()).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

// --- Shared layout helpers ---

const addDocumentHeader = (doc, mainTitle, subTitle) => {
  doc
    .fontSize(18)
    .fillColor(AMBER)
    .font("Helvetica-Bold")
    .text("The AI Schoolhouse", { align: "center" });

  doc
    .fontSize(9)
    .fillColor(STONE_500)
    .font("Helvetica")
    .text("AI-Generated Study Document", { align: "center" });

  doc.moveDown(1);

  doc
    .moveTo(doc.page.margins.left, doc.y)
    .lineTo(doc.page.width - doc.page.margins.right, doc.y)
    .strokeColor(STONE_300)
    .stroke();

  doc.moveDown(1);

  doc
    .fontSize(16)
    .fillColor(STONE_900)
    .font("Helvetica-Bold")
    .text(mainTitle);

  if (subTitle) {
    doc
      .fontSize(11)
      .fillColor(STONE_700)
      .font("Helvetica")
      .text(subTitle);
  }

  doc
    .fontSize(8.5)
    .fillColor(STONE_500)
    .font("Helvetica")
    .text(`Generated on ${formatDate()}`);

  doc.moveDown(1.2);
};

const addSectionHeading = (doc, text) => {
  doc.moveDown(0.8);
  doc
    .fontSize(13)
    .fillColor(AMBER_LIGHT)
    .font("Helvetica-Bold")
    .text(text);
  doc.moveDown(0.3);
};

const addBodyParagraph = (doc, text) => {
  doc
    .fontSize(10.5)
    .fillColor(STONE_700)
    .font("Helvetica")
    .text(text, { align: "justify", lineGap: 2 });
  doc.moveDown(0.5);
};

const addBulletedList = (doc, items) => {
  items.forEach((item) => {
    doc
      .fontSize(10.5)
      .fillColor(STONE_700)
      .font("Helvetica")
      .text(`•  ${item}`, { indent: 8, lineGap: 2 });
  });
  doc.moveDown(0.5);
};

const addTitleExplanationBlock = (doc, items) => {
  items.forEach((item) => {
    doc
      .fontSize(10.5)
      .fillColor(STONE_900)
      .font("Helvetica-Bold")
      .text(item.title);
    doc
      .fontSize(10)
      .fillColor(STONE_700)
      .font("Helvetica")
      .text(item.explanation, { lineGap: 1 });
    doc.moveDown(0.4);
  });
};

const addTermDefinitionBlock = (doc, items, termKey = "term", defKey = "definition") => {
  items.forEach((item) => {
    doc
      .fontSize(10.5)
      .fillColor(STONE_900)
      .font("Helvetica-Bold")
      .text(`${item[termKey]}:  `, { continued: true });
    doc
      .fontSize(10)
      .fillColor(STONE_700)
      .font("Helvetica")
      .text(item[defKey]);
    doc.moveDown(0.3);
  });
};

// Draws "Page X of Y" on every buffered page. Must be called AFTER all
// content is written and BEFORE doc.end().
const addFooterPageNumbers = (doc) => {
  const range = doc.bufferedPageRange();

  for (let i = 0; i < range.count; i += 1) {
    doc.switchToPage(range.start + i);

    const bottomY = doc.page.height - 35;

    doc
      .fontSize(8)
      .fillColor(STONE_500)
      .font("Helvetica")
      .text(`Page ${i + 1} of ${range.count}`, 0, bottomY, {
        align: "center",
        width: doc.page.width,
      });
  }
};

// Writes a finished PDFDocument to a uniquely-named temp file and resolves
// once the file is fully flushed to disk. Filename uses crypto.randomUUID()
// so it can never collide or be guessed/traversed from user input.
const writePdfToTempFile = async (doc, baseNameForDisplay) => {
  await mkdir(TEMP_DIR, { recursive: true });

  const uniquePart = crypto.randomUUID();
  const diskFileName = `${uniquePart}.pdf`;
  const filePath = path.join(TEMP_DIR, diskFileName);
  const downloadFileName = `${sanitizeFileNamePart(baseNameForDisplay)}.pdf`;

  await new Promise((resolve, reject) => {
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);
    doc.end();
    stream.on("finish", resolve);
    stream.on("error", reject);
  });

  return { filePath, downloadFileName };
};

// Deletes a temp PDF file. Safe to call even if the file is already gone.
export const cleanupTempPdf = async (filePath) => {
  try {
    await unlink(filePath);
  } catch (cleanupError) {
    if (process.env.NODE_ENV === "development") {
      console.error("Temp PDF cleanup failed:", cleanupError.message);
    }
  }
};

// ============================================================
// 1. AI Notes PDF
// ============================================================
export const generateNotesPdf = async ({ title, notes }) => {
  const doc = new PDFDocument({
    size: "A4",
    margins: PAGE_MARGINS,
    bufferPages: true,
  });

  addDocumentHeader(doc, "AI Notes", title);

  if (notes.shortNotes) {
    addSectionHeading(doc, "Short Notes");
    addBodyParagraph(doc, notes.shortNotes);
  }

  if (Array.isArray(notes.importantPoints) && notes.importantPoints.length > 0) {
    addSectionHeading(doc, "Important Points");
    addBulletedList(doc, notes.importantPoints);
  }

  if (Array.isArray(notes.keyConcepts) && notes.keyConcepts.length > 0) {
    addSectionHeading(doc, "Key Concepts");
    addTitleExplanationBlock(doc, notes.keyConcepts);
  }

  if (Array.isArray(notes.definitions) && notes.definitions.length > 0) {
    addSectionHeading(doc, "Definitions");
    addTermDefinitionBlock(doc, notes.definitions);
  }

  if (Array.isArray(notes.formulaList) && notes.formulaList.length > 0) {
    addSectionHeading(doc, "Formula List");
    notes.formulaList.forEach((f) => {
      doc.fontSize(10.5).fillColor(STONE_900).font("Helvetica-Bold").text(f.name);
      doc.fontSize(10.5).fillColor(AMBER).font("Helvetica-Bold").text(f.formula);
      if (f.description) {
        doc.fontSize(10).fillColor(STONE_700).font("Helvetica").text(f.description);
      }
      doc.moveDown(0.4);
    });
  }

  if (Array.isArray(notes.examRevisionNotes) && notes.examRevisionNotes.length > 0) {
    addSectionHeading(doc, "Exam Revision Notes");
    addBulletedList(doc, notes.examRevisionNotes);
  }

  addFooterPageNumbers(doc);

  return writePdfToTempFile(doc, `${title}-Notes`);
};

// ============================================================
// 2. Study Material ("Study Summary") PDF
// ============================================================
export const generateStudyMaterialPdf = async ({ title, studyMaterial }) => {
  const doc = new PDFDocument({
    size: "A4",
    margins: PAGE_MARGINS,
    bufferPages: true,
  });

  addDocumentHeader(doc, "Study Summary", title);

  if (studyMaterial.summary) {
    addSectionHeading(doc, "Summary");
    addBodyParagraph(doc, studyMaterial.summary);
  }

  if (studyMaterial.chapterOverview) {
    addSectionHeading(doc, "Chapter Overview");
    addBodyParagraph(doc, studyMaterial.chapterOverview);
  }

  if (studyMaterial.simpleExplanation) {
    addSectionHeading(doc, "Simple Explanation");
    addBodyParagraph(doc, studyMaterial.simpleExplanation);
  }

  if (Array.isArray(studyMaterial.keyConcepts) && studyMaterial.keyConcepts.length > 0) {
    addSectionHeading(doc, "Key Concepts");
    addTitleExplanationBlock(doc, studyMaterial.keyConcepts);
  }

  if (
    Array.isArray(studyMaterial.importantDefinitions) &&
    studyMaterial.importantDefinitions.length > 0
  ) {
    addSectionHeading(doc, "Important Definitions");
    addTermDefinitionBlock(doc, studyMaterial.importantDefinitions);
  }

  if (Array.isArray(studyMaterial.examPoints) && studyMaterial.examPoints.length > 0) {
    addSectionHeading(doc, "Exam Points");
    addBulletedList(doc, studyMaterial.examPoints);
  }

  if (Array.isArray(studyMaterial.flashcards) && studyMaterial.flashcards.length > 0) {
    addSectionHeading(doc, "Flashcards");
    studyMaterial.flashcards.forEach((card, index) => {
      doc
        .fontSize(10.5)
        .fillColor(STONE_900)
        .font("Helvetica-Bold")
        .text(`Q${index + 1}. ${card.question}`);
      doc
        .fontSize(10)
        .fillColor(STONE_700)
        .font("Helvetica")
        .text(`A. ${card.answer}`);
      doc.moveDown(0.4);
    });
  }

  addFooterPageNumbers(doc);

  return writePdfToTempFile(doc, `${title}-Study-Summary`);
};

// ============================================================
// 3. Quiz Result PDF
// ============================================================
export const generateQuizResultPdf = async ({ bookTitle, quizResult }) => {
  const doc = new PDFDocument({
    size: "A4",
    margins: PAGE_MARGINS,
    bufferPages: true,
  });

  addDocumentHeader(doc, "Quiz Result", bookTitle);

  // --- Result summary block ---
  doc.fontSize(11).fillColor(STONE_900).font("Helvetica-Bold").text("Result Summary");
  doc.moveDown(0.3);

  const summaryLines = [
    `Difficulty: ${quizResult.difficulty}`,
    `Score: ${quizResult.correctAnswers} / ${quizResult.totalQuestions}`,
    `Percentage: ${quizResult.percentage}%`,
    `Correct Answers: ${quizResult.correctAnswers}`,
    `Incorrect Answers: ${quizResult.incorrectAnswers}`,
    `Submitted On: ${formatDate(quizResult.submittedAt)}`,
  ];

  summaryLines.forEach((line) => {
    doc.fontSize(10.5).fillColor(STONE_700).font("Helvetica").text(line);
  });

  if (quizResult.feedback) {
    doc.moveDown(0.4);
    doc.fontSize(10.5).fillColor(STONE_900).font("Helvetica-Bold").text("Feedback:");
    doc.fontSize(10).fillColor(STONE_700).font("Helvetica").text(quizResult.feedback);
  }

  // --- Question-by-question review ---
  if (Array.isArray(quizResult.questionResults) && quizResult.questionResults.length > 0) {
    addSectionHeading(doc, "Question-by-Question Review");

    quizResult.questionResults.forEach((q, index) => {
      doc
        .fontSize(10.5)
        .fillColor(STONE_900)
        .font("Helvetica-Bold")
        .text(`Q${index + 1}. ${q.question}`);

      doc.moveDown(0.15);

      (q.options || []).forEach((opt) => {
        let label = "";
        let color = STONE_700;

        const isCorrectOption = opt.optionId === q.correctOptionId;
        const isSelectedOption = opt.optionId === q.selectedOptionId;

        if (isCorrectOption) {
          label = "[Correct Answer]  ";
          color = GREEN;
        } else if (isSelectedOption && !q.isCorrect) {
          label = "[Your Answer]  ";
          color = RED;
        }

        doc
          .fontSize(10)
          .fillColor(color)
          .font(label ? "Helvetica-Bold" : "Helvetica")
          .text(`${label}${opt.text}`, { indent: 10 });
      });

      if (q.explanation) {
        doc.moveDown(0.1);
        doc
          .fontSize(9.5)
          .fillColor(STONE_500)
          .font("Helvetica-Oblique")
          .text(`Explanation: ${q.explanation}`);
      }

      doc.moveDown(0.6);
    });
  }

  addFooterPageNumbers(doc);

  return writePdfToTempFile(doc, `${bookTitle}-Quiz-Result`);
};

export default {
  generateNotesPdf,
  generateStudyMaterialPdf,
  generateQuizResultPdf,
  cleanupTempPdf,
};