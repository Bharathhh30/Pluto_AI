import { Router } from "express";
import { User } from "../models/User";
import { Connection } from "../models/Connection";

const router = Router();

// api/users  -- for user login and signup = here we get user id and we will use userid as key for all the other
//  connection ids user1 : {google,linked,..} , user2 : {google,linedinf,...}


// POST /api/users/signup
router.post("/signup",async(req,res)=>{
    try{
        const {email,name} = req.body;
        if(!email || !name){
            return res.status(400).json({ ok: false, error: "Email and name required" });
        }

        // check karo if user exists
        let user = await User.findOne({email});
        if(!user){
            user = await User.create({email,name});
        }

        res.json({ok:true,userId : user._id});
    }catch(err:any){
        console.error("Signup error:", err);
        res.status(500).json({ ok: false, error: err.message });
    }
})

// POST /api/users/login
router.post("/login",async(req,res)=>{
    try{
        const {email} = req.body;
        if (!email) return res.status(400).json({ok:false,error:"Email requireddd"});

        const user = await User.findOne({email});
        if(!user) return res.status(404).json({ ok: false, error: "User not found" });

        console.log("login req came : ",user);
        res.json({ ok: true, userId: user._id });
    }catch (err: any) {
        console.error("Login error:", err);
        res.status(500).json({ ok: false, error: err.message });
    }
})


// ------- below is just for raw backend usage and above is for frontend call handling

// create user /api/users/create
router.post('/create',async (req,res)=>{
    try{
        const {name , email} = req.body;
        const user = new User({name,email});
        await user.save();
        res.json({ok:true,user});
    }catch(err : any){
        res.status(400).json({ok : false,error : err.message});
    }
});


// list users /api/users
router.get('/',async(_,res)=>{
    const users = await User.find();
    res.json({ok : true,users});
});

export default router;