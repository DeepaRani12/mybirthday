import mongoose from 'mongoose';
const schema=new mongoose.Schema({guestName:{type:String,trim:true,maxlength:80},files:[{type:String,required:true}],createdAt:{type:Date,default:Date.now,index:true}});
export default mongoose.model('PhotoBatch',schema,'photo_batches');
