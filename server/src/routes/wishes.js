import{Router}from'express';
import Wish from'../models/Wish.js';
const router=Router();
router.get('/',async(_req,res,next)=>{try{res.json(await Wish.find().sort({createdAt:-1}).limit(60).lean())}catch(e){next(e)}});
router.post('/',async(req,res,next)=>{try{if(typeof req.body?.text!=='string')return res.status(400).json({message:'Wish must be text'});const text=req.body.text.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,'').replace(/<[^>]*>/g,'').trim();if(!text||text.length>180)return res.status(400).json({message:'Wish must be between 1 and 180 characters'});if(req.body.guest!==undefined&&(typeof req.body.guest!=='string'||req.body.guest.length>60))return res.status(400).json({message:'Invalid guest name'});res.status(201).json(await Wish.create({text,guest:req.body.guest?.trim()||'A friend'}))}catch(e){next(e)}});
export default router;
