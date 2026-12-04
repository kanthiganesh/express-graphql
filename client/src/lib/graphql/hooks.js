import { useMutation, useQuery } from "@apollo/client"
import { createJobMutation, getCompanyByIdQuery, getJobListQuery, jobByIdQuery } from "./queries"

export function useCompany(id){
    const {data, loading, error} = useQuery(getCompanyByIdQuery,{
        variables:{id}
    })
    return {company:data?.company,loading,error}
}

export function useJob(id){
     const {data, loading, error} = useQuery(jobByIdQuery,{
        variables:{id}
    })
    return {job:data?.job,loading,error}
}


export function useJobList(limit=10, offset=0){
     const {data, loading, error} = useQuery(getJobListQuery,{
        fetchPolicy: 'network-only',
        variables:{limit, offset}
    }) 
    return {jobs:data?.jobs,loading,error}
}


export function useCreateJob(){
    const [ mutation,{ loading } ] = useMutation(createJobMutation)
    const createJob = async (title,description)=>{
        const {data} = await mutation({
            variables:{input:{title,description}},
            update:((cache,{data})=>{
                console.log("update==",data)
                cache.writeQuery({
                    query:jobByIdQuery,
                    variables:{id:data.job.id},
                    data
                })
            })
        })
        return data.job
    }
    return { createJob , loading }
}