import axios from "axios";

export async function fetchAccessToken(){
    try {
      const auth=Buffer.from(`${process.env.CONSUMER_KEY}:${process.env.CONSUMER_SECRET}`).toString("base64")
        const response=await axios.get("https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",{
            headers:{
                Authorization:`Basic ${auth}`
            }
        })
      
      const data=response.data
  
    
      return{
        success:true,
        access_token:data.access_token
      }  
    } catch (error) {
        return{
            success:false,
            message:error.message||"spmething went wrong"
        }
    }
}
export function getTimeStamp(){
    const date=new Date()

    const YYYY=date.getFullYear()
    const MM=String(date.getMonth()+1).padStart(2,"0")
    const DD=String(date.getDate()).padStart(2,"0")
    const HH=String(date.getHours()).padStart(2,"0")
    const mm=String(date.getMinutes()).padStart(2,"0")
    const ss=String(date.getSeconds()).padStart(2,"0")


    return `${YYYY}${MM}${DD}${HH}${mm}${ss}`

    
}