import mongoose from 'mongoose';
const schema=new mongoose.Schema({guest:{type:String,trim:true,maxlength:60,default:'A friend'},text:{type:String,required:true,trim:true,maxlength:180},createdAt:{type:Date,default:Date.now,index:true}});
export default mongoose.model('Wish',schema,'wishes');
