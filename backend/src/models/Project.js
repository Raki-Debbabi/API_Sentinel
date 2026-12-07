import { Schema, model } from 'mongoose';

const projectSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    baseUrl: { type: String, trim: true, maxlength: 300, default: '' },
    usesHttps: { type: Boolean, required: true },
  },
  { timestamps: true }
);

export default model('Project', projectSchema);
