import { Schema, model } from 'mongoose';
import { computeRisk } from '../utils/scoring.js';

const checkSchema = new Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true, trim: true, maxlength: 100 },
    importance: { type: Number, required: true, min: 0, max: 10 },
    recommended: { type: Number, min: 0, max: 10, default: null },
    implemented: { type: Boolean, default: false },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    isCustom: { type: Boolean, default: false },
  },
  { _id: true }
);

const apiSchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    path: { type: String, required: true, trim: true, maxlength: 300, match: /^\// },
    method: { type: String, required: true, enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    checks: { type: [checkSchema], default: [] },
    // False until the first assessment is saved; until then the API is "not assessed".
    assessed: { type: Boolean, default: false },
    // Computed by the app on every save, never set by the user.
    riskPercent: { type: Number, default: 0 },
    riskLevel: {
      type: String,
      enum: ['CRITICAL', 'MEDIUM', 'LOW', 'NOT_ASSESSED'],
      default: 'NOT_ASSESSED',
      index: true,
    },
  },
  { timestamps: true }
);

apiSchema.index({ project: 1, method: 1, path: 1 }, { unique: true });

// Keep the risk in sync. Always modify and save() documents
// (findOneAndUpdate and updateOne skip this hook).
apiSchema.pre('save', function (next) {
  Object.assign(this, computeRisk(this.checks, this.assessed));
  next();
});

export default model('Api', apiSchema);
