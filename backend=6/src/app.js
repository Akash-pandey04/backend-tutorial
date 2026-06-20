 import express from "express";
import cors from "cors";
//for accessing cookies
import cookieParser from "cookie-parser";

const app = express();
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
// file forder ko store lkarne ke liye config hai
app.use(express.static("public"));
app.use(cookieParser());

  // import routes
   import Router from "./routes/router.routes.js" ;
 //yelink ke bsde route me jo j=hai vo call honge iske pahkle nhi
   app.use("/api/v1/users",Router) ;
 



 export {app} ;