import Project from '../models/Project.js';
import Api from '../models/Api.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildProjectSummaries, tally } from '../services/projectSummary.js';

export const getStats = asyncHandler(async (req, res) => {
  const [projects, apis] = await Promise.all([
    Project.find({ owner: req.userId }).select('_id').lean(),
    Api.find({ owner: req.userId }).select('project riskPercent riskLevel').lean(),
  ]);
  const summaries = buildProjectSummaries(projects, apis);
  res.json({
    totalProjects: projects.length,
    totalApis: apis.length,
    projects: tally([...summaries.values()].map((s) => s.riskLevel)), // { critical, medium, low, notAssessed }
    apis: tally(apis.map((a) => a.riskLevel)),
  });
});
