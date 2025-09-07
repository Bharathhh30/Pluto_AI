import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import "dotenv/config";

import usersRouter  from './routes/users';
import llmRouter from './routes/llm';
import agentRouter from './routes/agent';
import authRouter  from './routes/auth';
import driveRouter from "./routes/drive";


const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health",(_,res) =>{
    res.json({ok : true, msg: "Backend running"});
});

// mounting user routes
app.use("/api/users",usersRouter);
// mounting llm routes
app.use("/api/llm",llmRouter);
// mounting agent routes
app.use("/api/agent", agentRouter);
// mounting auth routes
app.use("/api/auth", authRouter);
// mounting drive routes
app.use("/api/drive", driveRouter);




const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI!;

mongoose.connect(MONGO_URI).then(()=>{
    console.log("Connected to MongoDB");
    app.listen(PORT,()=> console.log(`Server on http://localhost:${PORT}`));
}).catch(err =>{
    console.error("connection error : ",err);
}); 


