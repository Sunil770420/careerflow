import Application from '../models/Application.js';
import InterviewNote from '../models/InterviewNote.js';

export const getInterviews = async (req, res) => {
  try {
    const interviews = await InterviewNote.find({ user: req.user._id })
      .populate('application', 'companyName role status location')
      .sort({ interviewDate: 1, createdAt: -1 });

    res.json(interviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createInterview = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.body.application,
      user: req.user._id
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const interview = await InterviewNote.create({
      ...req.body,
      user: req.user._id
    });

    const populatedInterview = await InterviewNote.findById(interview._id).populate(
      'application',
      'companyName role status location'
    );

    res.status(201).json(populatedInterview);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateInterview = async (req, res) => {
  try {
    const interview = await InterviewNote.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!interview) {
      return res.status(404).json({ message: 'Interview note not found' });
    }

    if (req.body.application) {
      const application = await Application.findOne({
        _id: req.body.application,
        user: req.user._id
      });

      if (!application) {
        return res.status(404).json({ message: 'Application not found' });
      }
    }

    Object.assign(interview, req.body);
    await interview.save();

    const updatedInterview = await InterviewNote.findById(interview._id).populate(
      'application',
      'companyName role status location'
    );

    res.json(updatedInterview);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteInterview = async (req, res) => {
  try {
    const interview = await InterviewNote.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!interview) {
      return res.status(404).json({ message: 'Interview note not found' });
    }

    await interview.deleteOne();

    res.json({ message: 'Interview note deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};