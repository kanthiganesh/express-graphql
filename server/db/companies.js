import DataLoader from 'dataloader';
import { connection } from './connection.js';

const getCompanyTable = () => connection.table('company');

export async function getCompany(id) {
  return await getCompanyTable().first().where({ id });
}


export const companyLoader = new DataLoader(async (ids) => {
  const companies = await getCompanyTable().whereIn('id', ids);
  const companyMap = {};
  companies.forEach((company) => {
    companyMap[company.id] = company;
  });
  return ids.map((id) => companyMap[id]);
})

export const createCompanyLoader = ()=>{
  return new DataLoader(async (ids) => {
  const companies = await getCompanyTable().whereIn('id', ids);
  const companyMap = {};
  companies.forEach((company) => {
    companyMap[company.id] = company;
  });
  return ids.map((id) => companyMap[id])
  })
}