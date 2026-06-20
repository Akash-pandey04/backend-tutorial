 import mongooos ,{Schema }  from "mongoos"
import { User } from "./user.module";

  const subcriptionSchema =  new Schema({
    subriber :{
         type :  Schema.Types.objectId ,
         ref :User
    },
    channel : {
        type : Schema.Types.ObjectId ,
        ref: User

    }
  })

   export const subcription =  mongooos.model("subcription",subcriptionSchema)