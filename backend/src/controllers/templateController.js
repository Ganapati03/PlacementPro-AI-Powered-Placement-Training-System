import asyncHandler from 'express-async-handler';
import EmailTemplate from '../models/EmailTemplate.js';

// @desc    Get all email templates
// @route   GET /api/templates
// @access  Private/Admin/College/Company
export const getTemplates = asyncHandler(async (req, res) => {
    try {
        // Filter: Show templates created by this user OR (optionally) global defaults if we want
        // For strict separation as requested: Only show what user created
        // If we want defaults to be visible to all: { $or: [{ createdBy: req.user._id }, { isGlobal: true }] }
        // For now, based on "separated", we stick to createdBy.
        
        let query = { createdBy: req.user._id };
        
        // Exception: If user is Super Admin, maybe they see all? Or keep it separated for them too?
        // Let's keep it simple: Everyone sees their own templates.
        
        let templates = await EmailTemplate.find(query).sort({ createdAt: -1 });
        
        // Optional: If you want to seed defaults for NEW companies/colleges on first load?
        // We'll skip that auto-seeding logic for now to avoid complexity, or keep the existing one 
        // but ensure it assigns createdBy correctly if we keep it. 
        // The existing 0-check seeding might be dangerous if it seeds properly but then you create one and never see defaults again.
        // Let's rely on manual creation for now or the existing seed if it matched the user.

        // If it's a new user and they have 0 templates, maybe seed THEIR defaults?
        if (templates.length === 0) {
             const defaultTemplates = [
                {
                    name: 'Welcome Email',
                    subject: 'Welcome to the platform',
                    body: "Dear {{student_name}},\n\nWelcome! We are excited to have you.\n\nBest,\nAdmin",
                    isDefault: true,
                    createdBy: req.user._id
                }
                // Add more context-aware defaults later if needed
            ];
            // Only seed if we really want to auto-populate. Commenting out to keep it clean for "separation" request.
            // await EmailTemplate.insertMany(defaultTemplates);
            // templates = ...
        }

        res.json(templates);
    } catch (error) {
        console.error('Error fetching templates:', error);
        res.status(500);
        throw new Error('Failed to fetch email templates: ' + error.message);
    }
});

// @desc    Create a new template
// @route   POST /api/templates
// @access  Private/Admin
export const createTemplate = asyncHandler(async (req, res) => {
    const { name, subject, body } = req.body;

    // Check if name exists for THIS user
    const templateExists = await EmailTemplate.findOne({ name, createdBy: req.user._id });

    if (templateExists) {
        res.status(400);
        throw new Error('You already have a template with this name');
    }

    const template = await EmailTemplate.create({
        name,
        subject,
        body,
        createdBy: req.user._id // IMPORTANT: correctly assign owner
    });

    if (template) {
        res.status(201).json(template);
    } else {
        res.status(400);
        throw new Error('Invalid template data');
    }
});

// @desc    Update a template
// @route   PUT /api/templates/:id
// @access  Private/Admin
export const updateTemplate = asyncHandler(async (req, res) => {
    const { name, subject, body } = req.body;
    const template = await EmailTemplate.findById(req.params.id);

    if (template) {
        // Authorization Check
        if (template.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
             res.status(403);
             throw new Error('Not authorized to update this template');
        }

        template.name = name || template.name;
        template.subject = subject || template.subject;
        template.body = body || template.body;

        const updatedTemplate = await template.save();
        res.json(updatedTemplate);
    } else {
        res.status(404);
        throw new Error('Template not found');
    }
});

// @desc    Delete a template
// @route   DELETE /api/templates/:id
// @access  Private/Admin
export const deleteTemplate = asyncHandler(async (req, res) => {
    const template = await EmailTemplate.findById(req.params.id);

    if (template) {
        // Authorization Check
        if (template.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
             res.status(403);
             throw new Error('Not authorized to delete this template');
        }

        await template.deleteOne();
        res.json({ message: 'Template removed' });
    } else {
        res.status(404);
        throw new Error('Template not found');
    }
});
