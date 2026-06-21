import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    // Determine resource type based on mimetype
    const isRaw = file.mimetype.includes('pdf') || 
                  file.mimetype.includes('application/msword') || 
                  file.mimetype.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
                  
    // Sanitize filename: remove special chars, spaces -> underscores
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.]/g, '_');
    const ext = sanitizedName.split('.').pop();
    const nameWithoutExt = sanitizedName.split('.').slice(0, -1).join('.');
    
    const public_id = nameWithoutExt + '-' + Date.now();

    return {
      folder: 'placement-portal',
      allowed_formats: ['jpg', 'png', 'jpeg', 'pdf', 'doc', 'docx'],
      resource_type: isRaw ? 'raw' : 'image', 
      public_id: isRaw ? `${public_id}.${ext}` : public_id,
      format: isRaw ? undefined : file.mimetype.split('/')[1] 
    };
  },
});

const upload = multer({ storage: storage });

export { cloudinary, upload };
