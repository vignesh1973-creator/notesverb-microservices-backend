import express from 'express';
import { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import 'dotenv/config';
import proxyRoutes from './routes/proxy.js';
import { gatewayAuth } from './middleware/auth.js';
import {createErrorResponse} from '@notes/shared/utils';






const app = express();
const PORT = process.env.PORT || 8080;


app.use(
    helmet({
    crossOriginEmbedderPolicy: false,
    })
);


app.use(
    cors({
        origin: process.env.CORS_ORIGIN || "http://localhost:3000",
        credentials: process.env.CORS_CREDENTIALS === "true",
        methods: ["GET","POST","PUT","DELETE","OPTIONS"],
        allowedHeaders:[
            "Content-Type",
            "Authorization",
            "x-user-id"
        ]
    })
);



//app.use(express.json({limit:"10mb"}));
//app.use(express.urlencoded({extended:true}));



app.use(gatewayAuth)

app.use(proxyRoutes);



app.use(
    (error: any,
        req:Request,
        res:Response,
        next: NextFunction
    )=>{
        console.log("Unhandled error:",error);

        if(!res.headersSent){
            res.status(error.statusCode || 500)
                .json(createErrorResponse(error.message || "Internal error"));
        }
    }
);




const server = app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔗 Gateway URL: http://localhost:${PORT}`);
  console.log(`❤️  Health check: http://localhost:${PORT}/health`);
  console.log("");
  console.log("📋 Available endpoints:");
  console.log(`   Auth Service:  http://localhost:${PORT}/api/auth/*`);
  console.log(`   User Service:  http://localhost:${PORT}/api/users/*`);
  console.log(`   Notes Service: http://localhost:${PORT}/api/notes/*`);
  console.log(`   Tags Service:  http://localhost:${PORT}/api/tags/*`);
  console.log("");
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("🚦 Shutting down API Gateway...");
  server.close(() => {
    console.log("✅ API Gateway shut down gracefully.");
    process.exit(0);
  });
});

process.on("SIGTERM", () => {
  console.log("🚦 Shutting down API Gateway...");
  server.close(() => {
    console.log("✅ API Gateway shut down gracefully.");
    process.exit(0);
  });
});
