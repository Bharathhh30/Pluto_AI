import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import "dotenv/config";

import usersRouter  from './routes/users';
import llmRouter from './routes/llm';
import agentRouter from './routes/agent';
import authRouter  from './routes/auth';
import driveRouter from "./routes/drive";
import linkedinAuthRouter   from './routes/linkedinAuth';
import linkedinToolRouter from "./routes/linkedinTool";
import connectionsRouter from "./routes/connections";

import agentRoutes from "./routes/agents";


import linkedinToolsRoutes from './routes/linkedinTools';

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health",(_,res) =>{
    res.json({ok : true, msg: "Backend running"});
});

// to do something with linkedin , prefer this route and code file - linkedinTools.ts
app.use("/api/tools/linkedin", linkedinToolsRoutes);

// mounting user routes
app.use("/api/users",usersRouter);
// mounting llm routes
app.use("/api/llm",llmRouter);
// mounting agent routes
app.use("/api/agent", agentRouter);
// mounting auth routes
app.use("/api/auth", authRouter);
// mounting drive routes
app.use("/api/drivetools", driveRouter);
// mounting linkedin related auth routes
app.use("/api/auth/linkedin", linkedinAuthRouter);
// mounting linkedin tool router
app.use("/api/tools", linkedinToolRouter);
// mountinf connection status router
app.use("/api/connections", connectionsRouter);


// currently using this not agentRouter
app.use("/api/agent", agentRoutes);



const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI!;

mongoose.connect(MONGO_URI).then(()=>{
    console.log("Connected to MongoDB");
    app.listen(PORT,()=> console.log(`Server on http://localhost:${PORT}`));
}).catch(err =>{
    console.error("connection error : ",err);
}); 


