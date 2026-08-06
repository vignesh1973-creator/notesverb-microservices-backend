import {createServiceError, sanitizeInput} from '@notes/shared/utils';
import { CreateNoteRequest,Note,UpdateNoteRequest } from '@notes/shared/types';
import prisma from './database.js';
import { TagsServiceClient } from './tagsServiceClient.js';


export class NotesService {

    private tagsServiceClient: TagsServiceClient;

    constructor(){
        this.tagsServiceClient = new TagsServiceClient();
    }


    async createNote(
        userId: string,
        noteData: CreateNoteRequest
    ): Promise<Note>{

        const sanitizedTitle = sanitizeInput(noteData.title);
        const sanitizedContent = sanitizeInput(noteData.content);


        const note = await prisma.note.create({
            data:{
                userId,
                title:sanitizedTitle,
                content: sanitizedContent,
            }
        })

        if(noteData.tagIds && noteData.tagIds.length > 0){


        await this.tagsServiceClient.validateTags(noteData.tagIds,userId); 
        
                
            console.log("Adding tags:", noteData.tagIds);

            await this.addTagsToNote(note.id,noteData.tagIds);

            return this.getNoteById(note.id,userId);
        }

        return note as Note;
    }


    async getNoteById(noteId:string,userId:string):Promise<Note>{
        const note = await prisma.note.findFirst({
            where:{
                id: noteId,
                userId,
                isDeleted:false,
            },
            include:{
                noteTags:true,
            },
        });

        if(!note){
            throw createServiceError("Note not found",404);
        }

        return note as Note;
    }


    async getNotesByUser(
        userId: string,
        page:number = 1,
        limit: number = 50,
        search?: string
    ): Promise<{
        notes: Note[];
        total: number;
        page:number;
        totalPages: number;
    }>{

        const skip = (page -1)*limit;

        const where: any ={
            userId,
            isDeleted: false,
        };

        if(search){
            const sanitizedSearch = sanitizeInput(search);

            where.OR = [
                {
                    title:{
                        contains: sanitizedSearch,
                        mode: "insensitive",
                    },
                },
                {
                    content:{
                        contains: sanitizedSearch,
                        mode:"insensitive",
                    }
                },
            ];
        };

        const [notes, total] = await Promise.all([
            prisma.note.findMany({
                where,
                include:{
                    noteTags:true,
                },
                skip,
                take:limit,
                orderBy:{updatedAt:"desc"},
            }),
            prisma.note.count({
                where
            }),
        ]);

        const totalPages = Math.ceil(total/limit);

        return {
            notes,
            total,
            page,
            totalPages
        };
    }


    async updateNote(noteId:string,userId:string,noteData:UpdateNoteRequest):Promise<Note>{

        const existingNote = await prisma.note.findFirst({
            where:{
                id:noteId,
                userId,
                isDeleted:false
            }
        });

        if(!existingNote){
            throw createServiceError("Note not found",404)
        }

        const sanTitle = noteData.title ? sanitizeInput(noteData.title) : undefined;
       
        const sanContent = noteData.content ? sanitizeInput(noteData.content): undefined;


        const note = await prisma.note.update({
            where:{
                id: noteId
            },
            data:{
                title:sanTitle,
                content:sanContent
                
            }
        })


        if(noteData.tagIds){
            if(noteData.tagIds.length > 0){
                await this.tagsServiceClient.validateTags(
                    noteData.tagIds,
                    userId
                );
            }

            await this.replaceTags(
                note.id,
                noteData.tagIds
            )
        }

        return this.getNoteById(note.id,userId);
    }



private async addTagsToNote(noteId: string,tagIds:string[]):Promise<void>{
    const noteTagData = tagIds.map((tagId)=>({
        noteId,
        tagId,
    }));

    await prisma.noteTag.createMany({
        data: noteTagData,
        skipDuplicates:true
    });
}

private async replaceTags(
    noteId:string,
    tagIds: string[]
):Promise<void>{
    await prisma.noteTag.deleteMany({
        where:{
            noteId
        }
    });
    if(tagIds.length > 0){
        await this.addTagsToNote(noteId,tagIds);
    }
}

async getNotesByTag(
    userId:string,
    tagId:string,
    page:number = 1,
    limit: number = 50,
):Promise<{
    notes:Note[];
    total:number;
    page:number;
    totalPages: number;
}>{
    const skip = (page -1)*limit;

    const [notes,total] = await Promise.all([
        prisma.note.findMany({
            where:{
                userId,
                isDeleted:false,
                noteTags:{
                    some:{
                        tagId,
                    },
                },
            },
            include:{
                noteTags:true,
            },
            skip,
            take:limit,
            orderBy:{updatedAt:"desc"},
        }),

        prisma.note.count({
            where:{
                userId,
                isDeleted:false,
                noteTags:{
                    some:{
                        tagId
                    },
                },
            },
        }),
    ]);

    const totalPages = Math.ceil(total/limit);

    return {
        notes,
        total,
        page,
        totalPages,
    };
}

}