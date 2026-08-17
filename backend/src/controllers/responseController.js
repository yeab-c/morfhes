import Response from '../models/Response.js';
import Form from '../models/Form.js';

export const submitResponse = async (req, res) => {
  try {
    const { slug } = req.params;
    const { values } = req.body;

    const form = await Form.findOne({ slug }).lean();
    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    const response = await Response.create({
      formId: form._id,
      values
    });

    res.status(201).json({ 
      message: 'Response submitted successfully',
      id: response._id 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getResponses = async (req, res) => {
  try {
    const form = await Form.findOne({
      _id: req.params.formId,
      userId: req.user._id
    });

    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    const responses = await Response.find({ formId: req.params.formId })
      .sort({ submittedAt: -1 })
      .lean();

    res.json(responses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteResponses = async (req, res) => {
  try {
    const form = await Form.findOne({
      _id: req.params.formId,
      userId: req.user._id
    });

    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    await Response.deleteMany({ formId: req.params.formId });

    res.json({ message: 'Responses cleared successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
