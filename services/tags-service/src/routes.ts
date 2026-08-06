import { Router } from "express";
import * as tagController from './tagsController.js';
import { validateRequest } from "@notes/shared/middleware";
import { createTagSchema,validateTagsSchema } from "./validation.js";

const router = Router();


router.post("/",validateRequest(createTagSchema),tagController.createTag);
router.get("/",tagController.getTags);
router.get("/:tagId",tagController.getTagById);
router.post("/internal/validate",validateRequest(validateTagsSchema),tagController.validateTags);


export default router;