import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import "dotenv/config";
import {errorHandler,corsOptions,healthCheck} from '@notes/shared/middleware'
import authRoutes from './routes.js'




const app = express();
const PORT = process.env.PORT || 3001;


//middleware
app.use(cors(corsOptions()));
app.use(helmet());


app.use(express.json({limit: '10mb'}));
app.use(express.urlencoded({extended:true}));


app.use("/auth",authRoutes);
app.use("/health",healthCheck)

app.use(errorHandler);

app.listen(PORT, ()=>{
    console.log(`Auth service is running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
    console.log(`Health Check: http://localhost:${PORT}/health`)
})