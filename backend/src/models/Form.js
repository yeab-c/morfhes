import mongoose from 'mongoose';

const fieldOptionSchema = new mongoose.Schema({
  id: String,
  label: String,
  value: String
}, { _id: false });

const formFieldSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, required: true },
  label: { type: String, required: true },
  placeholder: String,
  helperText: String,
  required: Boolean,
  options: [fieldOptionSchema],
  min: Number,
  max: Number,
  pattern: String,
  minLabel: String,
  maxLabel: String,
  rows: [String],
  columns: [String]
}, { _id: false });

const formThemeSchema = new mongoose.Schema({
  accent: String,
  background: { type: String, enum: ['default', 'soft', 'grid'] },
  density: { type: String, enum: ['comfortable', 'compact'] },
  cornerStyle: { type: String, enum: ['soft', 'sharp'] },
  fontFamily: String,
  fontSize: String,
  buttonStyle: String,
  labelPosition: String,
  coverImage: String,
  showProgressBar: Boolean,
  successMessage: String,
  darkMode: Boolean
}, { _id: false });

const formSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  fields: [formFieldSchema],
  theme: formThemeSchema
}, {
  timestamps: true
});

// Compound index for user forms
formSchema.index({ userId: 1, createdAt: -1 });
formSchema.index({ slug: 1 });

export default mongoose.model('Form', formSchema);
