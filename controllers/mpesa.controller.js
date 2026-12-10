import axios from "axios";
import { fetchAccessToken, getTimeStamp } from "../services/mpesa.js";
import { Transaction } from "../models/mpesa.model.js";

export async function getAccessToken(req, res) {
  try {
    const auth = Buffer.from(
      `${process.env.CONSUMER_KEY}:${process.env.CONSUMER_SECRET}`,
    ).toString("base64");
    const response = await axios.get(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      },
    );

    const data = response.data;
    res.json({
      success: true,
      message: "success",
      data,
    });
  } catch (error) {
    res.json({
      success: false,
      message: error.message || "something went wrong",
      error,
    });
  }
}
export async function stkPush(req, res) {
  const { phone, amount } = req.body;
  try {
    const { access_token } = await fetchAccessToken();
    console.log(access_token);
    const timestamp = getTimeStamp();
    const password = Buffer.from(
      `${process.env.SHORTCODE}${process.env.PASSKEY}${timestamp}`,
    ).toString("base64");
    const url =
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest";

    const response = await axios.post(
      url,
      {
        BusinessShortCode: process.env.SHORTCODE,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: amount,
        PartyA: phone,
        PartyB: process.env.SHORTCODE,
        PhoneNumber: phone,
        CallBackURL: process.env.CALLBACK_URL,
        AccountReference: "order 001",
        TransactionDesc: "payment",
      },
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      },
    );
    res.json({
      success: true,
      data: response.data,
    });
  } catch (error) {
    res.json({
      success: false,
      message: error.message || "something went wrong",
      // error
    });
  }
}
const results=[]
export const callback = async (req, res) => {
  try {
    
    console.log("Callback received!");

    const stkCallback = req.body?.Body?.stkCallback;

    if (!stkCallback) {
      console.log("Invalid callback structure:", req.body);
      return res.status(200).json({
        success: false,
        message: "Invalid callback structure",
      });
    }

    console.log("Result Code:", stkCallback.ResultCode);
    console.log("Result Description:", stkCallback.ResultDesc);

    // Check whether payment was successful
    if (stkCallback.ResultCode !== 0) {
      console.log("Payment failed:", stkCallback.ResultDesc);
  results.push(stkCallback)
      return res.status(200).json({
        success: false,
        message: stkCallback.ResultDesc,
        stkCallback
      });
    }

    const callbackMetadata = stkCallback.CallbackMetadata;

    if (!callbackMetadata?.Item) {
      console.log("Callback metadata missing:", stkCallback);
     results.push(stkCallback)
      return res.status(200).json({
        success: false,
        message: "Callback metadata missing",
        stkCallback
      });
    }
      results.push(stkCallback)
    // Extract metadata
    const metadata = callbackMetadata.Item.reduce((acc, item) => {
      acc[item.Name] = item.Value;
      return acc;
    }, {});

    console.log("Test:", metadata);

    const transaction = await Transaction.create({
      CheckoutRequestID: stkCallback.CheckoutRequestID,
      Amount: metadata.Amount,
      MpesaReceiptNumber: metadata.MpesaReceiptNumber,
      TransactionDate: metadata.TransactionDate,
      PhoneNumber: metadata.PhoneNumber,
    });

    console.log("Transaction saved:", transaction);
    console.log("Reaches here!!");
    
    return res.status(200).json({
      success: true,
      stkCallback,
      message: "Callback received",
    });

  } catch (error) {
    console.error("Callback error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
};
export async function getTransactions(req,res){
  try {
    const transactions=await Transaction.find().sort({createdAt:-1})
    res.status(200).json({
      success:true,
      transactions
    })

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
}

export async function getTransaction(req,res){
const{checkoutRequestID}=req.params
try {
  const transaction=await Transaction.findOne({CheckoutRequestID:checkoutRequestID})
  if(!transaction){
    return res.status(200).json({
      success:false,
      message:"Transaction not found",
      

    
    })
  }
  res.status(200).json({
    success:true,
    transaction
   
  })
} catch (error) {
   return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong",
    });
}
}

export function checkPayment(req,res){
  const {checkoutRequestID}=req.params
try {
   const payment=results.find(result=>result.CheckoutRequestID===checkoutRequestID)
   if(!payment){
    return res.status(200).json({
      success:false,
      payment:{},
      
      message:"Payment result not found"
    })
   }
   console.log(payment);
   
   res.status(200).json({
    success:true,
    payment
   })
  
} catch (error) {
  return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong",
    });
}
}