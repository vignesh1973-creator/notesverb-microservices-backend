import { Router } from "express";
import * as noteController from './notesController.js';
import { validateRequest } from "@notes/shared/middleware";
import { createNoteSchema, getNotesByUserSchema } from "./validation.js";



const router = Router();


router.post("/",validateRequest(createNoteSchema),noteController.createNote);
router.get("/",validateRequest(getNotesByUserSchema), noteController.getNotes);
router.get("/:noteId",noteController.getNoteById);



export default router;