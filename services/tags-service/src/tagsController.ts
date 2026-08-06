import { Request,Response } from "express";
import { asyncHandler } from "@notes/shared/middleware";
import { TagsService } from "./tagsService.js";
import {
    createErrorResponse,
    createSuccessResponse
} from '@notes/shared/utils'

const tagsService = new TagsService();

export const createTag = asyncHandler(async(
    req:Request,res:Response
)=>{
    console.log(req.body);
    const userId = req.headers["x-user-id"] as string;

    if(!userId){
        return res.status(401).json(createErrorResponse("Unauthorized"));
    }

    const tag = await tagsService.createTag(userId,req.body);

    return res.status(201)
              .json(createSuccessResponse(tag,"Tag created successfully"));
});


export const getTags = asyncHandler(async(
    req:Request,res:Response
)=>{
    console.log("GET TAGS");

    const userId = req.headers["x-user-id"] as string;

     if(!userId){
        return res.status(401).json(createErrorResponse("Unauthorized"));
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 50,100);
    const search = req.query.search as string;

    const result = await tagsService.getTagsByUser(page,limit,search,userId);

    return res.status(200).json(
        createSuccessResponse(
            {
                tags: result.tags,
                pagination:{
                    page:result.page,
                    limit,
                    total:result.total,
                    totalPages: result.totalPages,
                },
            },
            "Tags retrieved successfully"
        )
    );

});


export const getTagById = asyncHandler(async(
    req:Request,res:Response
)=>{
    const userId = req.headers["x-user-id"] as string;
    const rawTagId = req.params.tagId;
    const tagId = Array.isArray(rawTagId) ? rawTagId[0] : rawTagId;

     if(!userId){
        return res.status(401).json(createErrorResponse("Unauthorized"));
    }

    if(!tagId){
        return res.status(400).json(createErrorResponse("Tag ID is required"));
    }

    const tag = await tagsService.getTagById(tagId,userId);

    return res.status(200)
             .json(createSuccessResponse(tag,"Tag retrieved successfully"))
});


export const validateTags = asyncHandler(async(
    req:Request,res:Response
)=>{

    console.log("Headers:", req.headers);
    console.log("Body:", req.body);

   const userId = req.headers["x-user-id"] as string;
     if(!userId){
        return res.status(401).json(createErrorResponse("Unauthorized"));
    }


    const {tagIds} = req.body;

     console.log("userId:", userId);
    console.log("tagIds:", tagIds);

    const result = await tagsService.validateTags(tagIds,userId);

    return res.status(200)
                .json(createSuccessResponse(result,"Tags validated successfully"));
});