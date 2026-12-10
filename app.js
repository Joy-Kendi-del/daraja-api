import express from "express"
import helmet from "helmet"
import dotenv from "dotenv"
import morgan from "morgan"
import { mpesaRouter } from "./routes/mpesa.route.js"
import mongoose from "mongoose"
import cors from "cors"

dotenv.config()

const app=express()
const PORT=process.env.PORT||5000
const allowedOrigins=["http://localhost:5173","https://mpesa-form.vercel.app"]
// middlewares
app.use(cors({origin:allowedOrigins}))
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(helmet())
app.use(morgan("dev"))


app.use("/api/v1",mpesaRouter)
// get request
app.get("/",(req,res)=>{
    res.json({
        message:"Welcome to daraja api with express"
    })

})

export default async function handler(req,res){
    try {
        if( mongoose.connection.readyState !==1){
            await mongoose.connect(process.env.MONGO_URI)
        }
        return app(req,res)
    } catch (error) {
        console.error("database error:",error.message)
        return res.status(500).json({
            message:"database connection failed"
        })

    }
}


// mongoose.connect(process.env.MONGO_URI).then(()=>{
//     console.log("connected to database");
//     app.listen(PORT,()=>{
//     console.log(`server is running on: http://localhost:${PORT}`);
    
// })
    
// }).catch(error=>{
//     console.error(error.message||"failed to connect to database")
// })