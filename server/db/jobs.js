import { connection } from './connection.js';
import { generateId } from './ids.js';

const getJobTable = () => connection.table('job');

const getTotalJobsCount = async () => {
  const { count } = await getJobTable().count('id as count').first();
  return count;
}

export async function getJobs(limit=10, offset=0) {
  const jobs = await getJobTable().select().orderBy('createdAt', 'desc').offset(offset).limit(limit);
  const totalCount = await getTotalJobsCount();
  return { totalCount, items: jobs };
}

export async function getJobsByCompanyId(companyId) {
  return await getJobTable().select().where({ companyId });
}

export async function getJob(id) {
  return await getJobTable().first().where({ id });
}

export async function createJob({ companyId, title, description }) {
  const job = {
    id: generateId(),
    companyId,
    title,
    description,
    createdAt: new Date().toISOString(),
  };
  await getJobTable().insert(job);
  return job;
}

export async function deleteJob(id,companyId) {
  const job = await getJobTable().first().where({ id,companyId });
  if (!job) {
    return null;
  }
  await getJobTable().delete().where({ id,companyId });
  return job;
}

export async function updateJob({ companyId,id, title, description }) {
  const job = await getJobTable().first().where({ id,companyId });
  if (!job) {
    return null;
  }
  const updatedFields = { title, description };
  await getJobTable().update(updatedFields).where({ id,companyId });
  return { ...job, ...updatedFields };
}
