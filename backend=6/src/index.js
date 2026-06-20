

 import dotenv from "dotenv";
 dotenv.config({
  path: './.env'
});
 import dns from "dns";


import { app } from "./app.js";
import connectdb from "./db/db.js";


dns.setServers(['1.1.1.1', '8.8.8.8']);

connectdb()
  .then(() => {
    app.listen(process.env.PORT || 8000, () => {
      console.log(`server is running on port ${process.env.PORT || 8000}`);
    });
  })

.catch((error)=>
 console.log("MONGO DB FAILED",error)
 
)












