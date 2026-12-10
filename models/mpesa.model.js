import mongoose from "mongoose";

const TransactionSchema=new mongoose.Schema(
    {
        CheckoutRequestID:{
            type:String,
            required:true
        },
        Amount:{
            type:Number,
            required:true
        },
        MpesaReceiptNumber:{
        type:String,
        required:true
        },
        TransactionDate:{
            type:Number,
            required:true
        },
        PhoneNumber:{
            type:Number,
            required:true
        }

    },
    {timestamps:true}
 
)

export const Transaction=mongoose.model("Transaction",TransactionSchema)