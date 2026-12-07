import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import Project from '../models/Project.js';
import Api from '../models/Api.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildDefaultChecks } from '../config/defaultChecks.js';

const MAX_CHECKS = 30;
const importance = z.number().int().min(0).max(10);

export const createApiSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  path: z.string().trim().min(1).max(300).regex(/^\//, 'Path must start with /'),
  method: z.string().trim().toUpperCase().pipe(z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])),
  description: z.string().trim().max(500).default(''),
});
export const updateApiSchema = createApiSchema.partial();

export const addCheckSchema = z.object({
  label: z.string().trim().min(1).max(100),
  importance: importance.min(1).default(5),
  implemented: z.boolean().default(false),
  notes: z.string().trim().max(500).default(''),
});

export const updateChecksSchema = z.object({
  checks: z
    .array(
      z.object({
        id: z.string(),
        implemented: z.boolean().optional(),
        importance: importance.optional(),
        notes: z.string().trim().max(500).optional(),
        label: z.string().trim().min(1).max(100).optional(), // custom checks only
      })
    )
    .min(1)
    .max(MAX_CHECKS),
});

const findOwnedApi = (req) => Api.findOne({ _id: req.params.id, owner: req.userId });
const duplicateMsg = { message: 'An API with this method and path already exists in the project' };

export const listApis = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.projectId, owner: req.userId }).select('_id');
  if (!project) return res.status(404).json({ message: 'Project not found' });
  const apis = await Api.find({ project: project._id }).sort({ createdAt: -1 });
  res.json({ apis });
});

export const createApi = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.projectId, owner: req.userId });
  if (!project) return res.status(404).json({ message: 'Project not found' });
  try {
    const api = await Api.create({
      ...req.body,
      project: project._id,
      owner: req.userId,
      checks: buildDefaultChecks(project.usesHttps),
    });
    res.status(201).json({ api });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json(duplicateMsg);
    throw err;
  }
});

export const getApi = asyncHandler(async (req, res) => {
  const api = await findOwnedApi(req);
  if (!api) return res.status(404).json({ message: 'API not found' });
  res.json({ api });
});

export const updateApi = asyncHandler(async (req, res) => {
  const api = await findOwnedApi(req);
  if (!api) return res.status(404).json({ message: 'API not found' });
  Object.assign(api, req.body);
  try {
    await api.save();
  } catch (err) {
    if (err.code === 11000) return res.status(409).json(duplicateMsg);
    throw err;
  }
  res.json({ api });
});

export const deleteApi = asyncHandler(async (req, res) => {
  const api = await findOwnedApi(req);
  if (!api) return res.status(404).json({ message: 'API not found' });
  await api.deleteOne();
  res.status(204).end();
});

// Save an assessment: which measures are in place, how important each is, and notes.
// The risk percentage is computed by the app when the document is saved.
export const updateChecks = asyncHandler(async (req, res) => {
  const api = await findOwnedApi(req);
  if (!api) return res.status(404).json({ message: 'API not found' });

  for (const u of req.body.checks) {
    const check = api.checks.id(u.id);
    if (!check) return res.status(400).json({ message: `Unknown measure: ${u.id}` });
    if (check.key === 'https' && u.implemented !== undefined) {
      return res.status(400).json({ message: 'HTTPS comes from the project setting' });
    }
    if (!check.isCustom && u.label !== undefined) {
      return res.status(400).json({ message: 'Only custom measures can be renamed' });
    }
    if (u.implemented !== undefined) check.implemented = u.implemented;
    if (u.importance !== undefined) check.importance = u.importance;
    if (u.notes !== undefined) check.notes = u.notes;
    if (u.label !== undefined) check.label = u.label;
  }
  api.assessed = true;
  await api.save();
  res.json({ api });
});

export const addCheck = asyncHandler(async (req, res) => {
  const api = await findOwnedApi(req);
  if (!api) return res.status(404).json({ message: 'API not found' });
  if (api.checks.length >= MAX_CHECKS) {
    return res.status(400).json({ message: `An API can have at most ${MAX_CHECKS} measures` });
  }
  api.checks.push({ ...req.body, key: `custom_${randomUUID().slice(0, 8)}`, isCustom: true });
  await api.save();
  res.status(201).json({ api });
});

export const deleteCheck = asyncHandler(async (req, res) => {
  const api = await findOwnedApi(req);
  if (!api) return res.status(404).json({ message: 'API not found' });
  const check = api.checks.id(req.params.checkId);
  if (!check) return res.status(404).json({ message: 'Measure not found' });
  if (!check.isCustom) return res.status(400).json({ message: 'Default measures cannot be removed' });
  check.deleteOne();
  await api.save();
  res.json({ api });
});
