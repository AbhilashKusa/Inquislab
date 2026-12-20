import type { MetadataRoute } from 'next';
import jobsData from '../data/jobs.json';
import projectsData from '../data/projects.json';

const base = 'https://www.inquislab.com';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base },
    { url: `${base}/careers` },
    ...projectsData.map((p) => ({ url: `${base}/careers/${p.id}` })),
    ...jobsData.map((j) => ({ url: `${base}/careers/${j.id}` })),
  ];
}
