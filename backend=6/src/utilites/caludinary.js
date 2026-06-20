import fs from 'fs';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';

const uploadonclaudinary = async (localFilePath) => {
    try {
        if (!localFilePath) return null;

        // config inside function so env vars are loaded by now
        cloudinary.config({
            cloud_name: process.env.CLAUDINARY_NAME,
            api_key: process.env.CLAUDINARY_API_KEY,
            api_secret: process.env.CLAUDINARY_API_SECRET,
        });

        console.log("API KEY →", process.env.CLAUDINARY_API_KEY); // verify it's loaded

        const absolutePath = path.resolve(localFilePath);
        const response = await cloudinary.uploader.upload(absolutePath, { resource_type: 'auto' });
        fs.unlinkSync(localFilePath);// remove local file after upload
        return response;

    } catch (error) {
        console.log("Cloudinary upload error →", error.message);
        if (localFilePath) fs.unlinkSync(path.resolve(localFilePath));
        return null;
    }
};

export { uploadonclaudinary };