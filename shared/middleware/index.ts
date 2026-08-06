import {Request, Response, NextFunction} from 'express';
import {JwtPayload , ServiceError , logError} from '../types/index.js';
import {createErrorResponse} from '../utils/index.js';

//AUTH_SERVICE_URL=http://auth-service:3001

import axios from 'axios';

declare global {
    namespace Express {
        interface Request {
            user?: any;
        }
    }
}


export function asyncHandler(
    fn: (req: Request , res: Response, next: NextFunction)=> Promise<any>
){
    return(req: Request, res: Response,next: NextFunction): void =>{
        Promise.resolve(fn(req,res,next)).catch(next);
    }
}


export function errorHandler(
    error: ServiceError,
    req:Request,
    res:Response,
    next: NextFunction
){
    logError(error,{
        method: req.method,
        url: req.url,
        body: process.env.NODE_ENV === 'development' ? req.body : undefined,
        params: req.params,
        query: req.query,
    });

    const statusCode = error.statusCode || 500;
    const message = error.message || "Internal Server Error";

    res.status(statusCode).json(createErrorResponse(message));

    next();
}


export async function authenticateToken(
    req:Request,
    res:Response,
    next:NextFunction
){
    console.log("===== authenticateToken called =====")
  try {
    const authHeader = req.headers.authorization;
    console.log("Incoming Header:", authHeader)

    if(!authHeader?.startsWith("Bearer ")){
        return res
                .status(401)
                .json(createErrorResponse("Access token required"));
    }


    const response = await axios.post(
        `${process.env.AUTH_SERVICE_URL}/validate`,
        {},
        {
            headers:{
                Authorization: authHeader
            }
        }
    );

      console.log("Auth Service Response:", response.data);

    req.user = response.data.data;

    next();


  } catch (error) {
    console.error("FULL ERROR:", error);

    if (axios.isAxiosError(error)) {
        console.log("Status:", error.response?.status);
        console.log("Response:", error.response?.data);
        console.log("Message:", error.message);
        console.log("URL:", `${process.env.AUTH_SERVICE_URL}/validate`);
    }

    return res.status(401).json(
        createErrorResponse("Invalid or expired token")
    );
}
}


export function validateRequest(schema: any){
    return(req: Request, res:Response, next:NextFunction)=>{
        const {error} = schema.validate(req.body);

        if(error){
            const errors: Record<string, string[]>={};
            error.details.forEach((detail: any) => {
                const field = detail.path.join(".");
                if(!error[field]){
                    errors[field] = [];
                }
                errors[field].push(detail.message);
            });

            return res.status(400).json({
                success: false,
                message: "Validation error",
                errors
            });
        }
        next();
    }
}

export function corsOptions(){
    return{
        origin: process.env.CORS_ORIGIN || "http://localhost:3000",
        credentials: process.env.CORS_CREDENTIALS === 'true',
        methods: ["GET", "POST","PUT","DELETE","OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    }
}

export function healthCheck(req:Request, res:Response){
    res.json({status: "ok",timeStamp: new Date().toISOString()});
}