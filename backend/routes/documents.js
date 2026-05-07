import { Router } from "express";
import { cleanRawText } from "../utils/textCleaner.js";
import { createDocument } from "../services/documentStore.js";

export const documentsRouter = Router();

documentsRouter.post("/", (req, res) => {
  try {
    const { title, sourceType, rawText, docCategory } = req.body ?? {};
    const text = cleanRawText(rawText ?? "");
    if (!text) {
      return res.status(400).json({ error: "rawText is required" });
    }

    const doc = createDocument({
      title,
      sourceType,
      rawText: text,
      docCategory,
    });

    return res.json({
      documentId: doc.documentId,
      title: doc.title,
      rawTextLength: text.length,
      status: "uploaded",
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Failed to store document" });
  }
});
