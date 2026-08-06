import { Request, Response, NextFunction } from "express";
import axios from "axios";
import { createErrorResponse } from "@notes/shared/utils";


declare global{
    namespace Express {
        interface Request {
            user?: any;
        }
    }
}

const publicRoutes =[
    "/health",
    "/status",
    "/",
    "/api/auth/register",
    "/api/auth/login",
    "/api/auth/refresh"
]


export function isPublicRoute(path: string): boolean{
    return publicRoutes.some((route)=>{
        if(route.endsWith("*")){
            return path.startsWith(route.slice(0,-1));
        }

        return path === route || path.startsWith(route + "/");
    })
}


export async function gatewayAuth(req:Request, res:Response, next: NextFunction){

    console.log("===== Gateway Auth =====");
console.log("Original URL:", req.originalUrl);
console.log("Authorization:", req.headers.authorization);


    if(isPublicRoute(req.path)){
       return next()
    }

    const authHeader = req.headers["authorization"];
   
    if (!authHeader?.startsWith("Bearer ")) {
        return res.status(401).json(
            createErrorResponse("Access token required")
        );
    }

    console.log("Calling Auth Service...");

    try {
        const response = await axios.post(
            `${process.env.AUTH_SERVICE_URL}/auth/validate`,
            {},
            {
                headers:{
                    Authorization : authHeader
                }
            }
        );

        console.log("Auth Response:", response.data);

        req.user = response.data.data;

        req.headers["x-user-id"] = response.data.data.userId;

        next();
        
    } catch (error) {
        
        return res.status(401).json(
            createErrorResponse("Invalid or expired token")
        )
    }
      

        
}