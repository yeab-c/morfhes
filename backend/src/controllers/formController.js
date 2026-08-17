import Form from '../models/Form.js';
import { nanoid } from 'nanoid';

const slugify = (text) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
};

export const createForm = async (req, res) => {
  try {
    const { title = 'Untitled form', description, fields, theme } = req.body;
    const id = nanoid(10);
    const slug = `${slugify(title)}-${id.slice(0, 4)}`;

    const form = await Form.create({
      userId: req.user._id,
      slug,
      title,
      description,
      fields: fields || [],
      theme
    });

    res.status(201).json(form);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getForms = async (req, res) => {
  try {
    const forms = await Form.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json(forms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getForm = async (req, res) => {
  try {
    const form = await Form.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).lean();

    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    res.json(form);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getFormBySlug = async (req, res) => {
  try {
    const form = await Form.findOne({ slug: req.params.slug })
      .select('-userId')
      .lean();

    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    res.json(form);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateForm = async (req, res) => {
  try {
    const { title, description, fields, theme } = req.body;

    const form = await Form.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { title, description, fields, theme },
      { new: true, runValidators: true }
    ).lean();

    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    res.json(form);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteForm = async (req, res) => {
  try {
    const form = await Form.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    res.json({ message: 'Form deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const duplicateForm = async (req, res) => {
  try {
    const original = await Form.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).lean();

    if (!original) {
      return res.status(404).json({ message: 'Form not found' });
    }

    const id = nanoid(10);
    const slug = `${slugify(original.title + ' copy')}-${id.slice(0, 4)}`;

    const duplicate = await Form.create({
      userId: req.user._id,
      slug,
      title: `${original.title} (copy)`,
      description: original.description,
      fields: original.fields.map(f => ({ ...f, id: nanoid(8) })),
      theme: original.theme
    });

    res.status(201).json(duplicate);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
