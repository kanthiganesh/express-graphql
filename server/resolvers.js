import { getCompany } from "./db/companies.js";
import { createJob, deleteJob, getJob, getJobs, getJobsByCompanyId, updateJob } from "./db/jobs.js";
import {GraphQLError} from 'graphql';
export const resolvers={
    Query:{
        jobs: async (_root,{limit, offset})=> {
            const data = await getJobs(limit, offset)
            return data
        },
        job: async (_root,{id})=>{
            const job = await getJob(id)
            if(!job)
                notFoundError("Job not found with id "+id)
            return job;
        },
        company:async(_root,{id})=>{
            const company = await getCompany(id)
            if(!company)
                notFoundError("Company not found with id "+id)
            return company;
        }

    },
    Mutation:{
        createJob: async (_root,{input:{title,description}},context) => {
            const {companyId} = isUserLogged(context)
            return await createJob({companyId,title,description})
        },
        deleteJob: async (_root,{id},context)=>{
            const user = isUserLogged(context)
            const job = await deleteJob(id,user.companyId)
            if(!job){
                notFoundError("No job found")
            }
            return job;
        },
        updateJob:  async (_root,{input:{id,title,description}},context)=>{
            const {companyId} = isUserLogged(context)
            const job = await updateJob({companyId,id,title,description})
            if(!job){
                notFoundError("No job found")
            }
            return job;
        },
    },
    Job:{
        date:(job)=>isoDate(job.createdAt),
        company:(job,_args,{companyLoader})=> companyLoader.load(job.companyId)
    },
    Company:{
        jobs:(company)=>getJobsByCompanyId(company.id)
    }
}

function isUserLogged(context){
     const {user} = context;
    if(!user)
        unAuthorisedError()
    return user;
}
function notFoundError(message){
    throw new GraphQLError(message,{extensions:{code:"NOT_FOUND"}})
}

function unAuthorisedError(){
    throw new GraphQLError("User not authorised",{extensions:{code:"UNAUTHORISED"}})
}

const isoDate = (dateString) => dateString.slice(0,'dd-mm-yyyy'.length)