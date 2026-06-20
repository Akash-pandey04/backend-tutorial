import fs from 'fs';
import multer from 'multer';



const uploadDir = './public/tmp';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}





const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname);
    }
});

const upload = multer({
    storage,
    fileFilter: function (req, file, cb) {
        console.log("Multer received file →", file.originalname); // add this
        cb(null, true);
    }
});

export default upload;