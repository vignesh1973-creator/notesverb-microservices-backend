import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import "dotenv/config";
import {corsOptions,
        errorHandler,
        healthCheck
} from '@notes/shared/middleware';
import tagsRoutes from './routes.js';


const app = express();
const PORT = process.env.PORT || 3004;


app.use(cors(corsOptions()));
app.use(helmet());


app.use(express.json({limit: "10mb"}));
app.use(express.urlencoded({extended:true}));

app.use("/tags",tagsRoutes);
app.use("/health",healthCheck);


app.use(errorHandler);

app.listen(PORT, ()=>{
    console.log(`Tag Service is running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
});