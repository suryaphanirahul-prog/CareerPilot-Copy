import express from 'express';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

const router = express.Router();
function auth(req,res,next){
  const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
  try { if(!token) throw new Error(); req.user=jwt.verify(token,process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({success:false,message:'Please sign in again.'}); }
}
function admin(req,res,next){ if(req.user.role!=='admin') return res.status(403).json({success:false,message:'Administrator access required.'}); next(); }
router.use(auth);

router.get('/profile', async(req,res)=>{
  const {rows}=await pool.query('SELECT id,name,email,role,subscription_status,subscription_plan,subscription_until FROM users WHERE id=$1',[req.user.id]);
  if(!rows[0]) return res.status(404).json({success:false});
  res.json({success:true,user:rows[0]});
});
router.get('/resumes',async(req,res)=>{
  const {rows}=await pool.query('SELECT id,file_name,mime_type,file_size,created_at FROM resumes WHERE user_id=$1 ORDER BY created_at DESC',[req.user.id]);
  res.json({success:true,resumes:rows});
});
router.post('/resumes',async(req,res)=>{
  const {fileName,mimeType,data}=req.body||{};
  if(!fileName||!data||!['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(mimeType)) return res.status(400).json({success:false,message:'Upload a PDF or DOCX resume.'});
  const buffer=Buffer.from(data,'base64');
  if(!buffer.length||buffer.length>5*1024*1024) return res.status(400).json({success:false,message:'Resume must be under 5 MB.'});
  const {rows}=await pool.query('INSERT INTO resumes(user_id,file_name,mime_type,file_size,file_data) VALUES($1,$2,$3,$4,$5) RETURNING id,file_name,mime_type,file_size,created_at',[req.user.id,fileName,mimeType,buffer.length,buffer]);
  res.status(201).json({success:true,resume:rows[0]});
});
router.get('/resumes/:id/download',async(req,res)=>{
  const {rows}=await pool.query('SELECT file_name,mime_type,file_data FROM resumes WHERE id=$1 AND user_id=$2',[req.params.id,req.user.id]);
  if(!rows[0]) return res.status(404).json({success:false,message:'Resume not found.'});
  res.setHeader('Content-Type',rows[0].mime_type); res.setHeader('Content-Disposition',`attachment; filename="${rows[0].file_name.replace(/[\r\n"]/g,'')}"`); res.send(rows[0].file_data);
});
router.get('/payments',async(req,res)=>{
 const {rows}=await pool.query('SELECT id,plan,amount,currency,status,razorpay_payment_id,created_at FROM payments WHERE user_id=$1 ORDER BY created_at DESC',[req.user.id]); res.json({success:true,payments:rows});
});
router.post('/payments/order',async(req,res)=>{
 const {plan='CareerPilot Pro 30-day pass',amount=499}=req.body||{};
 if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET) return res.status(503).json({success:false,message:'Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to the backend environment.'});
 if(!Number.isInteger(amount)||amount<1||amount>100000) return res.status(400).json({success:false,message:'Invalid amount.'});
 try{
  const response=await fetch('https://api.razorpay.com/v1/orders',{method:'POST',headers:{Authorization:`Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64')}`,'Content-Type':'application/json'},body:JSON.stringify({amount,currency:'INR',receipt:`cp_${req.user.id}_${Date.now()}`,notes:{userId:String(req.user.id),plan}})});
  const order=await response.json(); if(!response.ok) throw new Error(order.error?.description||'Could not create payment order.');
  await pool.query('INSERT INTO payments(user_id,plan,amount,currency,status,razorpay_order_id) VALUES($1,$2,$3,$4,$5,$6)',[req.user.id,plan,amount,'INR','created',order.id]);
  res.json({success:true,order,keyId:process.env.RAZORPAY_KEY_ID});
 }catch(e){res.status(502).json({success:false,message:e.message});}
});
router.post('/payments/verify',async(req,res)=>{
 const {razorpay_order_id,razorpay_payment_id,razorpay_signature}=req.body||{};
 if(!process.env.RAZORPAY_KEY_SECRET) return res.status(503).json({success:false,message:'Razorpay is not configured.'});
 const expected=crypto.createHmac('sha256',process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
 if(!razorpay_signature||Buffer.byteLength(expected)!==Buffer.byteLength(razorpay_signature)||!crypto.timingSafeEqual(Buffer.from(expected),Buffer.from(razorpay_signature))) return res.status(400).json({success:false,message:'Payment signature verification failed.'});
 const result=await pool.query("UPDATE payments SET status='paid',razorpay_payment_id=$1,updated_at=NOW() WHERE razorpay_order_id=$2 AND user_id=$3 RETURNING id",[razorpay_payment_id,razorpay_order_id,req.user.id]);
 if(!result.rowCount) return res.status(404).json({success:false,message:'Payment order not found.'});
 await pool.query("UPDATE users SET subscription_status='active',subscription_plan='CareerPilot Pro 30-day pass',subscription_until=NOW()+INTERVAL '30 days' WHERE id=$1",[req.user.id]);
 res.json({success:true,message:'Payment verified. Your subscription is active.'});
});
router.get('/admin/overview',admin,async(req,res)=>{
 const [users,payments,totals]=await Promise.all([
  pool.query('SELECT id,name,email,created_at,subscription_status,subscription_plan,subscription_until FROM users ORDER BY created_at DESC LIMIT 200'),
  pool.query('SELECT p.id,p.plan,p.amount,p.currency,p.status,p.razorpay_payment_id,p.created_at,u.name,u.email FROM payments p JOIN users u ON u.id=p.user_id ORDER BY p.created_at DESC LIMIT 200'),
  pool.query("SELECT COUNT(*)::int AS users, COUNT(*) FILTER(WHERE subscription_status='active')::int AS active_subscriptions, COALESCE(SUM(amount) FILTER(WHERE status='paid'),0)::int AS revenue FROM payments")
 ]);
 res.json({success:true,users:users.rows,payments:payments.rows,totals:totals.rows[0]});
});
export default router;
