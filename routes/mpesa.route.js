import express from "express"
import { callback, checkPayment, getAccessToken, getTransaction, getTransactions, stkPush } from "../controllers/mpesa.controller.js"
export const mpesaRouter=express.Router()

mpesaRouter.get("/access_token",getAccessToken
)
mpesaRouter.post("/stkpush",stkPush)
mpesaRouter.post("/callback",callback)
mpesaRouter.get("/transactions",getTransactions)
mpesaRouter.get("/transactions/:checkoutRequestID",getTransaction)
mpesaRouter.get("/payments/:checkoutRequestID",checkPayment)