import { z } from 'zod';
import Project from '../models/Project.js';
import Api from '../models/Api.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildProjectSummaries } from '../services/projectSummary.js';

const baseUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v), 'Must start with http:// or https://');

export const createProjectSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(100),
  description: z.string().trim().max(500).default(''),
  baseUrl: baseUrl.default(''),
  usesHttps: z.boolean(),
});

export const updateProjectSchema = createProjectSchema.partial();

async function withSummary(project) {
  const apis = await Api.find({ project: project._id }).select('project riskPercent riskLevel').lean();
  const summary = buildProjectSummaries([project], apis).get(String(project._id));
  return { ...project.toObject(), summary };
}

const findOwned = (req) => Project.findOne({ _id: req.params.id, owner: req.userId });

export const listProjects = asyncHandler(async (req, res) => {
  const [projects, apis] = await Promise.all([
    Project.find({ owner: req.userId }).sort({ createdAt: -1 }).lean(),
    Api.find({ owner: req.userId }).select('project riskPercent riskLevel').lean(),
  ]);
  const summaries = buildProjectSummaries(projects, apis);
  res.json({ projects: projects.map((p) => ({ ...p, summary: summaries.get(String(p._id)) })) });
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({ ...req.body, owner: req.userId });
  res.status(201).json({ project: await withSummary(project) });
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await findOwned(req);
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json({ project: await withSummary(project) });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await findOwned(req);
  if (!project) return res.status(404).json({ message: 'Project not found' });

  const httpsChanged = req.body.usesHttps !== undefined && req.body.usesHttps !== project.usesHttps;
  Object.assign(project, req.body);
  await project.save();

  // The "https" measure on every API is inherited from the project, so keep it in sync.
  if (httpsChanged) {
    const apis = await Api.find({ project: project._id });
    await Promise.all(
      apis.map((api) => {
        const check = api.checks.find((c) => c.key === 'https');
        if (!check) return null;
        check.implemented = project.usesHttps;
        return api.save(); // save() so the score is recalculated
      })
    );
  }
  res.json({ project: await withSummary(project) });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await findOwned(req);
  if (!project) return res.status(404).json({ message: 'Project not found' });
  await Api.deleteMany({ project: project._id });
  await project.deleteOne();
  res.status(204).end();
});
