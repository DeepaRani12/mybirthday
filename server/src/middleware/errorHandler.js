import fs from 'node:fs/promises';

export async function errorHandler(err,req,res,_next){
  await Promise.all((req.files||[]).map(file=>fs.unlink(file.path).catch(()=>{})));
  if(res.headersSent)return;
  if(err.type==='entity.parse.failed'||err instanceof SyntaxError)return res.status(400).json({message:'Invalid request body'});
  if(err.code==='LIMIT_FILE_SIZE')return res.status(413).json({message:'Each photo must be 300 KB or smaller'});
  if(err.code==='LIMIT_FILE_COUNT'||err.code==='LIMIT_UNEXPECTED_FILE')return res.status(400).json({message:'You can send up to 8 photos using the photos field'});
  if(err.message==='Only JPEG and PNG images are allowed'||err.message==='File content does not match JPEG or PNG')return res.status(415).json({message:err.message});
  if(err.name==='ValidationError'||err.name==='CastError')return res.status(400).json({message:'Invalid request data'});
  const status=Number(err.status||err.statusCode);
  if(status>=400&&status<500)return res.status(status).json({message:'Invalid request'});
  if(process.env.NODE_ENV!=='production')console.error(err);
  return res.status(500).json({message:'Something went wrong on the server'});
}
