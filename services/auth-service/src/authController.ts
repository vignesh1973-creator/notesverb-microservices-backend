import { Request,Response } from "express";
import { asyncHandler } from "@notes/shared/middleware";
import { AuthService } from "./authService.js";
import { createErrorResponse,createSuccessResponse } from "@notes/shared/utils";


const authService = new AuthService();

export const register = asyncHandler(async(req:Request, res:Response)=>{
    const {email,password} = req.body;

     await authService.register(email,password);

    res.status(201).json(createSuccessResponse(null,"User registered Successfully"))
});


export const login = asyncHandler(async(req:Request,res:Response)=>{
    const {email,password} = req.body;

    const tokens = await authService.login(email,password);

    res.status(200).json(createSuccessResponse(tokens,"User logged in successfully"));
});


export const refreshTokens = asyncHandler(async(req:Request,res:Response)=>{
    const {refreshToken} = req.body;
    const tokens = await authService.refreshToken(refreshToken);

    res.status(200).json(createSuccessResponse(tokens,"Tokens refreshed successfully"));
})

export const logout = asyncHandler(async(req:Request,res:Response)=>{
    const {refreshToken} = req.body;

    await authService.logout(refreshToken);

    res.status(200).json(createSuccessResponse(null,"User logged out successfully"));
});

export const deleteAccount = asyncHandler(async(req:Request,res:Response)=>{
    const userId = req.user?.userId;

    if(!userId){
        return res.status(401).json(createErrorResponse("Unauthorized"));
    }

    await authService.deleteUser(userId);

    return res.status(200).json(createSuccessResponse(null,"Account deleted successfully"));
});


export const validateToken = asyncHandler(
    async(req:Request,res:Response)=>{
    
    const authHeader = req.headers.authorization;


    const token = authHeader?.split(" ")[1];


    const payload = await authService.validateToken(token!);

    return res.status(200).json(createSuccessResponse(payload,"Token is valid"))
})