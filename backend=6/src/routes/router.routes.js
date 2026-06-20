import express from 'express';
import { loginUser,
   loggeduser,
    registerUser  ,
     refreshAccessToken ,
      isPasswordMatch ,
  Updateaccountdetails ,
  UpdateUseravtar ,
  UpdateUserCoverimage ,
  getuserchannelprofile,
  getwatchHistory,
  Currentuser
}
 from '../controller/user.controller.js';
import upload from '../middleware/multer.middleware.js';
import { verifyJWT } from '../middleware/auth.middleware.js';


const Router = express.Router();

Router.route("/register").post(
  upload.fields([
    { name: 'avatar', maxCount: 1 },
  
    { name: 'coverImage', maxCount: 1 },
  
  ]),
  registerUser
);
Router.route("/login").post(loginUser);
Router.route("/loggeduser").post( verifyJWT, loggeduser);
Router.route("/refresh-token").post(refreshAccessToken);
Router.route("/change-password").post(verifyJWT, isPasswordMatch);
Router.route("/current-user").get(verifyJWT, Currentuser);
Router.route("/update-account-details").patch(verifyJWT, Updateaccountdetails);
Router.route("/update-avatar").patch(verifyJWT, upload.single('avatar'), UpdateUseravtar);
Router.route("/update-cover-image").patch(verifyJWT, upload.single('coverImage'), UpdateUserCoverimage);
Router.route("/c/username").get(verifyJWT, getuserchannelprofile);
Router.route("/watch-history").get(verifyJWT, getwatchHistory);




export default Router;