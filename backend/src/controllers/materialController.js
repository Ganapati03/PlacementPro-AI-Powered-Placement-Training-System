import asyncHandler from 'express-async-handler';
import StudyMaterial from '../models/StudyMaterial.js';

const uploadMaterial = asyncHandler(async (req, res) => {
    const material = await StudyMaterial.create({
        ...req.body,
        uploadedBy: req.user.id
    });
    res.json(material);
});

const getMaterials = asyncHandler(async (req, res) => {
    const materials = await StudyMaterial.find();
    res.json(materials);
});

export { uploadMaterial, getMaterials };
