import asyncHandler from './../utilites/asynhandler.js';
import { ApiError } from './../utilites/Apierror.js';
import { User } from './../modules/user.module.js';
import { uploadonclaudinary } from './../utilites/caludinary.js';
import { ApiResponse } from './../utilites/Apiresponse.js';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const generateAccessTokenandRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const accesstoken = user.generateAccessToken();
    const refreshtoken = user.generateRefreshToken();

    user.refreshToken = refreshtoken;
    await user.save({ validateBeforeSave: false });

    return { accesstoken, refreshtoken };
  } catch (error) {
    throw new ApiError(500, error.message || 'Error generating tokens');
  }
};



const registerUser = asyncHandler(async (req, res) => {
  try {
    const { fullName, username, email, password } = req.body;

    if ([fullName, username, email, password].some((field) => field?.trim() === '')) {
      throw new ApiError(400, 'All fields are required');
    }

    const existedUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existedUser) {
      throw new ApiError(409, 'User already exists with this email or username');
    }

    const avatarLocalPath = req.files?.avatar?.[0]?.path;
    let coverImageLocalPath;

    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
      coverImageLocalPath = req.files.coverImage[0].path;
    }

    if (!avatarLocalPath) {
      throw new ApiError(400, 'Avatar is required');
    }

    const avatar = await uploadonclaudinary(avatarLocalPath);
    const coverImage = await uploadonclaudinary(coverImageLocalPath);

    if (!avatar) {
      throw new ApiError(400, 'Avatar is required');
    }

    const user = await User.create({
      fullname: fullName,
      username: username.toLowerCase(),
      email,
      password,
      avatar: avatar.url,
      coverImage: coverImage?.url || '',
    });

    const createdUser = await User.findById(user._id).select('-password -refreshToken');

    if (!createdUser) {
      throw new ApiError(500, 'Something went wrong while creating user');
    }

    return res.status(201).json(new ApiResponse(200, createdUser, 'User registered successfully'));
  } catch (error) {
    throw error;
  }
});
const loginUser = asyncHandler(async (req, res) => {
  try {
    const { email, password, username } = req.body;

    if ((!email && !username) || !password) {
      throw new ApiError(400, 'Email/username and password are required');
    }

    const user = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (!user) {
      throw new ApiError(404, 'User not found with this email or username');
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      throw new ApiError(401, 'Invalid password');
    }

    const { accesstoken, refreshtoken } = await generateAccessTokenandRefreshToken(user._id);
    const loggedUser = await User.findById(user._id).select('-password -refreshToken');

    const option = {
      httpOnly: true,
      secure: true,
    };

    return res.status(200).cookie('refreshToken', refreshtoken, option).json(
      new ApiResponse(200, { user: loggedUser, accesstoken }, 'User logged in successfully')
    );
  } catch (error) {
    throw error;
  }
});

const loggeduser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: { refreshToken: 1 },
    },
    { new: true }
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .clearCookie('accessToken', options)
    .clearCookie('refreshToken', options)
    .json(new ApiResponse(200, {}, 'User logged out successfully'));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
   try {
      
 
  const incomingRefreshToken = req.cookies?.refreshToken || req.cookies?.refershtoken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, 'Unauthorized request');
  }

  const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
  const user = await User.findById(decodedToken?._id);

  if (!user) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  if (incomingRefreshToken !== user?.refreshToken) {
    throw new ApiError(401, 'Refresh token is expired or has been used');
  }

  const { accesstoken, refreshtoken } = await generateAccessTokenandRefreshToken(user._id);
  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie('accessToken', accesstoken, options)
    .cookie('refreshToken', refreshtoken, options)
    .json(new ApiResponse(200, { accesstoken, refreshToken: refreshtoken }, 'Access token refreshed'));
      } catch (error) {
       throw new  ApiError(401, error?.message || "invaild refersh token")
   }
});

 const isPasswordMatch = asyncHandler(async(req,res) => {
         const { oldPassword , newPassword} = req.boby ;
             const user =  await User.findById(req.user?.id);
           const isPasswordCorrect = user.isPasswordCorrect(oldPassword);

           if(!isPasswordCorrect){
            throw new ApiError(400 ,"INVALID OLD PASSWORD");
           }
             user.password = newPassword ;
             user.save({validateBeforeSave : false}) ;
              return res.status(200).json(
                 new ApiResponse (200, {},"PASSWORD CHANGED SUCCESSFULLY")
              )


 });

  const Currentuser = asyncHandler(async(req,res) => {
     return res.status(200).json((
      200,req.user ," Current User Fetched Succesfully"
     ))
  });

  const Updateaccountdetails = asyncHandler(async(req,res)=>{
     const {  fullName, email} = req.boby ;
     if(!fullName || ! email){
      throw new ApiError(400,"ALL FEILDS ARE REQUIRED")
     }
     const user = User.findByIdAndUpdate(req.user?._id,{
      $set : {
          fullName  : fullName ,
          email :email 
      },
     }, {new : true}
    ).select("-password")

     res.status(200).json(new ApiError(200 , user, "account updated succcessfully"))
    });


   const  UpdateUseravtar = asyncHandler(async(req,res)=>{

              const avatarLocalPath =  req.file?.path ;
              if(!avatarLocalPath){
                  throw new ApiError(400 , "avtar file not found")
              }
              const avtar =  await uploadonclaudinary(avatarLocalPath);
              if(!avtar.url){
            throw new ApiError(400 , " ERROR WHILE LOADING A AVATAR  ")
  
              }
               
          const avatar = await user.findByIdAndUpdate(req.user?.id,{
         $set : {
          avatar  : avatar.url ,
            },
         },
         {new : true}).select("-password")
          res.status(200).json(
            new ApiResponse
           ( 200,
            avatar , " Avataar image has been updated" )
          )
           })

const UpdateUserCoverimage = asyncHandler(async (req, res) => {
  
  const coverimageLocalPath = req.file?.path;
  if (!coverimageLocalPath) {
    throw new ApiError(400, "Cover image not found");
  }

  // Step 1: Get old image URL before updating
  const existingUser = await User.findById(req.user?.id).select("coverImg");
  const oldCoverImgUrl = existingUser?.coverImg; // e.g. "https://res.cloudinary.com/.../old.jpg"

  // Step 2: Upload new image to Cloudinary
  const Coverimg = await uploadOnCloudinary(coverimageLocalPath);
  if (!Coverimg?.url) {
    throw new ApiError(400, "Error while uploading cover image");
  }

  // Step 3: Update user with new image URL
  const user = await User.findByIdAndUpdate(
    req.user?.id,
    { $set: { coverImg: Coverimg.url } },
    { new: true }
  ).select("-password");

  // Step 4: Delete old image from Cloudinary (after successful update)
  if (oldCoverImgUrl) {
    const publicId = oldCoverImgUrl.split("/").pop().split(".")[0]; // extract public_id
    await cloudinary.uploader.destroy(publicId);
  }

  res.status(200).json(
    new ApiResponse(200, user, "Cover image has been updated")
  );
});
// created for subcriber and subcribe count
const getuserchannelprofile  = asyncHandler(async (req, res) => {
   const  {username} = req.params
   if(!username?.trim()){
    throw new ApiError(400, "useername is missing")
   }
     const channel =  await User.aggregate([
      {
        $match :{
          username : username?.toLowerCase() ,

        },
      },
      {
        $lookup : {
           from : "subcriptions" ,
           localFeild : "_id" ,
           foreignFeild : "channels",
           as : "subscriber " , 
        }
      },
      {
           lookup : {
            from : "subcriptions" ,
           localFeild : "_id" ,
           foreignFeild : "subriber",
           as : "subscriberto " ,  
           }
      },
      {
           $addFields : {
            subscriberCount  : {
              $size : "$subscriber"
            }, 
            subscribeToCount : {
              $size : "$subscriberto"
            },
            isSubcribe : {
                  $cond :  {
                    if :{$in : [req.user?._id , "subscribers.subscriber"]}
                  }
            }
            

           }
      },
      {
        $project : {
           fullName: 1 ,
           username : 1 ,
           subscriberCount : 1 ,
           subscribeToCount : 1 ,
           coverImage : 1 ,
           avatar : 1 ,
           email :  1 ,
           isSubcribe : 1

        }
      },

    ])
     if(!channel?.length){
      throw new ApiError(400 , "channel does not exists ");
     }

      res.status(200).json(
        new ApiError(200,channel[0],"user channel fetched successfully")
      )
  

});

const getwatchHistory  = asyncHandler(async (req, res) => {
   const user  = await  User.aggregate([
    {
      $match : {
        id : new mongoose.Types.ObjectId(req.user._id) 

    }} ,
    {
      $lookup : {
           from  : "video" ,
           localFeild  :  "watchHistory" , 
           foreignFeild  : "_id" , 
            as : "watchHistory" , 
            pipeline : [
                {
                  $lookup : {
                    from  : "user" ,
           localFeild  :  "owner" , 
           foreignFeild  : "_id" , 
            as : "owner" , 
            pipeline : [ 
              {
                $project  :{
                  fullName : 1 ,
                  username :1  ,
                  avatat : 1 ,
                }
              }
            ]

                  }
                }
            ]
      }
    },

   ])
   res.status(200).json(
    new ApiResponse(200,user[0].watchHistory ,   " watch history fetch successfully")
   )
})



export {
  registerUser,
  loginUser,
  loggeduser,
  refreshAccessToken,
  Currentuser,
  isPasswordMatch ,
  Updateaccountdetails ,
  UpdateUseravtar ,
  UpdateUserCoverimage ,
  getuserchannelprofile,
  getwatchHistory
  
};