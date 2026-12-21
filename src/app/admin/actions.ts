'use server';
import { Octokit } from '@octokit/rest';
import fs from 'fs';
import path from 'path';
import { revalidatePath } from 'next/cache';
import { Job, buildJobFromForm, validatePassword, isValidPassword } from '@/lib/job-utils';
import { Project, buildProjectFromForm } from '@/lib/project-utils';

const REPO_OWNER = 'AbhilashKusa';
const REPO_NAME = 'Inquislab';
const JOBS_PATH = 'src/data/jobs.json';
const PROJECTS_PATH = 'src/data/projects.json';

type Item = Job | Project;

// Turn GitHub API errors into a message the admin can act on.
function saveErrorMessage(err: unknown, fallback: string): string {
  const status = (err as { status?: number })?.status;
  if (status === 401) return 'Save failed: the GitHub token (GITHUB_PAT in Vercel) is invalid or expired. Create a new one and redeploy.';
  if (status === 403 || status === 404) return 'Save failed: the GitHub token (GITHUB_PAT in Vercel) cannot write to AbhilashKusa/Inquislab. Give it Contents: Read and write on that repo, then redeploy.';
  if (status === 409) return 'Save failed: the file changed at the same time. Reload the page and try again.';
  const msg = (err as { message?: string })?.message;
  return msg || fallback;
}
type ItemType = 'job' | 'project';

function getFilePath(relativePath: string) {
  return path.join(process.cwd(), relativePath);
}

function readData<T>(relativePath: string): T[] {
  try {
    const filePath = getFilePath(relativePath);
    if (!fs.existsSync(filePath)) return [];
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.error(`Missing or invalid data file: ${relativePath}`, err);
    return [];
  }
}

// Read the newest copy from GitHub so back-to-back saves don't overwrite each other.
async function readLatest<T>(relativePath: string): Promise<T[]> {
  const token = process.env.GITHUB_PAT;
  if (process.env.NODE_ENV === 'development' || !token) return readData<T>(relativePath);
  try {
    const octokit = new Octokit({ auth: token });
    const { data } = await octokit.repos.getContent({ owner: REPO_OWNER, repo: REPO_NAME, path: relativePath });
    if (!Array.isArray(data) && data.type === 'file' && 'content' in data) {
      return JSON.parse(Buffer.from(data.content, 'base64').toString('utf8'));
    }
  } catch (err) {
    console.error(`Could not read ${relativePath} from GitHub, using deployed copy`, err);
  }
  return readData<T>(relativePath);
}

async function saveData<T>(relativePath: string, data: T[], commitMessage: string) {
  const fileContent = JSON.stringify(data, null, 2);

  if (process.env.NODE_ENV === 'development') {
    fs.writeFileSync(getFilePath(relativePath), fileContent);
  } else {
    const token = process.env.GITHUB_PAT;
    if (!token) throw new Error('Missing GITHUB_PAT environment variable.');

    const octokit = new Octokit({ auth: token });

    let sha: string | undefined;
    try {
      const { data: fileData } = await octokit.repos.getContent({
        owner: REPO_OWNER,
        repo: REPO_NAME,
        path: relativePath,
      });
      if (!Array.isArray(fileData) && fileData.type === 'file') {
        sha = fileData.sha;
      }
    } catch {
      // File doesn't exist yet
    }

    await octokit.repos.createOrUpdateFileContents({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      path: relativePath,
      message: commitMessage,
      content: Buffer.from(fileContent).toString('base64'),
      ...(sha ? { sha } : {})
    });
  }
  
  revalidatePath('/');
  revalidatePath('/careers');
}

// ─── GENERIC HANDLERS ───

async function publish(type: ItemType, formData: FormData) {
    const pwd = formData.get('password')?.toString() || null;
    if (!isValidPassword(pwd)) return { success: false, error: 'Invalid controller password.' };

    const path = type === 'job' ? JOBS_PATH : PROJECTS_PATH;
    const data = await readLatest<Item>(path);
    const newItem = type === 'job' ? buildJobFromForm(formData) : buildProjectFromForm(formData);

    if (data.some(item => item.id === newItem.id)) {
        return { success: false, error: `${type} with ID "${newItem.id}" already exists.` };
    }

    data.push(newItem);
    try {
        await saveData(path, data, `Controller: Published ${type} "${newItem.title}"`);
        if (type === 'job') revalidatePath(`/careers/${newItem.id}`);
        return { success: true };
    } catch (err) {
        return { success: false, error: saveErrorMessage(err, 'Failed to save data to GitHub.') };
    }
}

async function update(type: ItemType, formData: FormData) {
    const pwd = formData.get('password')?.toString() || null;
    if (!isValidPassword(pwd)) return { success: false, error: 'Invalid controller password.' };

    const path = type === 'job' ? JOBS_PATH : PROJECTS_PATH;
    const data = await readLatest<Item>(path);
    const itemId = formData.get('id')?.toString();
    const index = data.findIndex(item => item.id === itemId);

    if (index === -1) return { success: false, error: `${type} "${itemId}" not found.` };

    const updatedItem = type === 'job' ? buildJobFromForm(formData) : buildProjectFromForm(formData);
    updatedItem.id = itemId!;
    if (type === 'job') {
      // Keep the apply email text the form does not edit.
      const prev = data[index] as Job;
      const next = updatedItem as Job;
      if (prev.applyEmail) next.applyEmail = prev.applyEmail;
      if (prev.applyBody) next.applyBody = prev.applyBody;
      if (prev.applySubject && prev.title === next.title) next.applySubject = prev.applySubject;
    }
    data[index] = updatedItem;
    
    try {
        await saveData(path, data, `Controller: Updated ${type} "${updatedItem.title}"`);
        if (type === 'job') revalidatePath(`/careers/${updatedItem.id}`);
        return { success: true };
    } catch (err) {
        return { success: false, error: saveErrorMessage(err, 'Failed to save update to GitHub.') };
    }
}

async function del(type: ItemType, formData: FormData) {
    const pwd = formData.get('password')?.toString() || null;
    if (!isValidPassword(pwd)) return { success: false, error: 'Invalid controller password.' };

    const path = type === 'job' ? JOBS_PATH : PROJECTS_PATH;
    const data = await readLatest<Item>(path);
    const itemId = formData.get('id')?.toString();
    const index = data.findIndex(item => item.id === itemId);

    if (index === -1) return { success: false, error: `${type} "${itemId}" not found.` };

    const item = data[index];
    data.splice(index, 1);
    
    try {
        await saveData(path, data, `Controller: Deleted ${type} "${item.title}"`);
        return { success: true };
    } catch (err) {
        return { success: false, error: saveErrorMessage(err, 'Failed to delete from GitHub.') };
    }
}

// ─── JOBS ───
export async function getJobs() {
  return readLatest<Job>(JOBS_PATH);
}

export async function publishJob(formData: FormData) {
  return publish('job', formData);
}

export async function updateJob(formData: FormData) {
  return update('job', formData);
}

export async function deleteJob(formData: FormData) {
  return del('job', formData);
}

// ─── PROJECTS ───
export async function getProjects() {
  return readLatest<Project>(PROJECTS_PATH);
}

export async function publishProject(formData: FormData) {
  return publish('project', formData);
}

export async function updateProject(formData: FormData) {
  return update('project', formData);
}

export async function deleteProject(formData: FormData) {
  return del('project', formData);
}

// ─── AUTH ───
export async function authenticate(password: string) {
  if (isValidPassword(password)) {
    return { success: true };
  }
  return { success: false, error: 'Invalid controller password.' };
}
