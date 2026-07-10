import Application from '../models/Application.js';
import Resume from '../models/Resume.js';

export const getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user._id })
      .populate('application', 'companyName role status')
      .sort({ createdAt: -1 });

    res.json(resumes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createResume = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      user: req.user._id
    };

    if (!payload.application) {
      delete payload.application;
    }

    if (payload.application) {
      const application = await Application.findOne({
        _id: payload.application,
        user: req.user._id
      });

      if (!application) {
        return res.status(404).json({ message: 'Application not found' });
      }
    }

    const resume = await Resume.create(payload);

    const populatedResume = await Resume.findById(resume._id).populate(
      'application',
      'companyName role status'
    );

    res.status(201).json(populatedResume);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!resume) {
      return res.status(404).json({ message: 'Resume record not found' });
    }

    const payload = { ...req.body };

    if (!payload.application) {
      payload.application = undefined;
    }

    if (payload.application) {
      const application = await Application.findOne({
        _id: payload.application,
        user: req.user._id
      });

      if (!application) {
        return res.status(404).json({ message: 'Application not found' });
      }
    }

    Object.assign(resume, payload);
    await resume.save();

    const updatedResume = await Resume.findById(resume._id).populate(
      'application',
      'companyName role status'
    );

    res.json(updatedResume);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!resume) {
      return res.status(404).json({ message: 'Resume record not found' });
    }

    await resume.deleteOne();

    res.json({ message: 'Resume record deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};