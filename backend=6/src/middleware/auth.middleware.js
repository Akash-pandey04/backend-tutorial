import { ApiError } from '../utilites/Apierror.js';
import jwt from 'jsonwebtoken';
import asyncHandler from '../utilites/asynhandler.js';
import { User } from '../modules/user.module.js';

export const verifyJWT = asyncHandler(async (req, res, next) => {
  try {
    const token = req.cookies?.accessToken || req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      throw new ApiError(401, 'Unauthorized request');
    }

    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decodedToken._id).select('-password -refreshToken');

    if (!user) {
      throw new ApiError(404, 'Invalid access token');
    }

    req.user = user;
    next();
  } catch (error) {
     throw new ApiError(401 ,error?.message  ||  " invalid access token")
  }
});