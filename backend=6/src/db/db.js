import mongoose from "mongoose" 
// import {Db_name} from"../constrants.js"

  const  connectdb = async () => {
     try {
        const connectionDB = await mongoose.connect(process.env.MONGO_URL)
        
         console.log(`\n MONGODB CONNECTION !! DB HOST : ${connectionDB.connection.host}`)
     
        
       

        
     } catch (error) {
        console.error("Mongobs connection failed",error)
        process.exit(1)        
     }
  }
  export default connectdb ;