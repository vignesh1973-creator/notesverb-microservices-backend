import { Request,Response } from "express";
import { asyncHandler } from "@notes/shared/middleware";
import { NotesService } from "./notesService.js";
import{
    createErrorResponse,
    createSuccessResponse,
    parseEnvInt
} from '@notes/shared/utils';


const noteService = new NotesService();

export const createNote = asyncHandler(async(
    req:Request,
    res:Response
)=>{
   const userId = req.headers["x-user-id"] as string;


    if(!userId){
        return  res.status(401).json(createErrorResponse("Unauthorized"));
    }

    
    const note = await noteService.createNote(userId,req.body);

    return res.status(201)
              .json(createSuccessResponse(note,"Note created Successfully"));
})

export const getNotes = asyncHandler(async(
    req:Request,
    res:Response
)=>{
   const userId = req.headers["x-user-id"] as string;


    if(!userId){
        return  res.status(401).json(createErrorResponse("Unauthorized"));
    }

    const page = parseEnvInt(req.query.page as string, 1);
    const limit = parseEnvInt(req.query.limit as string, 50);
    const search = req.query.search as string;

    const result = await noteService.getNotesByUser(userId,page,limit,search);

    return res.status(200)
              .json(createSuccessResponse(result,"Notes retrieved successfully"));
});


export const getNoteById = asyncHandler(async(
    req:Request,
    res:Response
)=>{
   const userId = req.headers["x-user-id"] as string;

    const noteId = Array.isArray(req.params.noteId) ? req.params.noteId[0] : req.params.noteId;

    if(!userId){
        return  res.status(401).json(createErrorResponse("Unauthorized"));
    }

    if(!noteId){
        return res.status(400).json(createErrorResponse("Invalid note id"));
    }

    const note = await noteService.getNoteById(noteId,userId);

    return res.status(200)
              .json(createSuccessResponse(note,"Note retrieved successfully"));
})


export const updateNote = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.headers["x-user-id"] as string;

    if (!userId) {
        return res
            .status(401)
            .json(createErrorResponse("Unauthorized"));
    }

    const { noteId } = req.params;

    if (Array.isArray(noteId)) {
        return res
            .status(400)
            .json(createErrorResponse("Invalid note id"));
    }

    const note = await noteService.updateNote(
        noteId,
        userId,
        req.body
    );

    return res.status(200).json(
        createSuccessResponse(
            note,
            "Note updated successfully"
        )
    );
});