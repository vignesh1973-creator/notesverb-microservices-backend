import { createServiceError } from "@notes/shared/utils";
import axios from 'axios';
import { Tag } from "@notes/shared/types";
import { valid } from "joi";

export interface TagValidationResponse{
    validTags: Tag[];
    invalidTagIds: string[];
}



export class TagsServiceClient {
    private baseUrl: string;

    constructor (){
        this.baseUrl = process.env.TAGS_SERVICE_URL || "http://localhost:3004";
    }

    async validateTags(
        tagIds: string[],
        userId: string
    ): Promise<TagValidationResponse>{

        try {
            const response = await axios.post(
                `${this.baseUrl}/tags/internal/validate`,
                {
                    tagIds,
                },
                {
                    headers:{
                        "x-user-id":userId,
                    },
                    timeout:5000,
                }
            );

            if(!response.data.success || !response.data.data){
                throw createServiceError("Tag validation failed",400);
            }
            return response.data.data;
        } catch (error) {
            
            if(axios.isAxiosError(error)){
                if(error.response){
                    throw createServiceError(
                        error.response.data?.error ||
                        "Tag validation failed",
                        error.response.status
                    );
                }

                if(error.request){
                    throw createServiceError(
                        "Tag service unavailable",
                        503
                    );
                }
            }

            throw createServiceError(
                "Internal communication failed",
                500
            );
        }
    }




    async getTagsByIds(
    tagIds: string[],
    userId:string
):Promise<Tag[]>{
    const validation = await this.validateTags(tagIds,userId);

    if(validation.invalidTagIds.length > 0){
        throw createServiceError(
            "One or more tags are invalid",
             400
        );
    }

    return validation.validTags;
}
}

