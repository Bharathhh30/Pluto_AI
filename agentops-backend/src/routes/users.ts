import { Router } from "express";
import { User } from "../models/User";

const router = Router();

// api/users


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