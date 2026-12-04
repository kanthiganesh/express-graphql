import { getAccessToken } from '../auth'
import { ApolloClient, ApolloLink, HttpLink, InMemoryCache, concat, gql } from "@apollo/client";

const endpoint = 'http://localhost:9000/graphql'

const authLink = new ApolloLink((operation,forward)=>{
     const token =  getAccessToken()
    if(token){
        operation.setContext({
            headers:{'Authorization':`Bearer ${token}`}
        })
    }
    return forward(operation)
})

export const apolloClient = new ApolloClient({
    link: concat(authLink,new HttpLink({ uri: endpoint})),
    cache: new InMemoryCache(),
})



const jobDetailFragment = gql`
    fragment JobDetail on Job{
        id
        title
        date
        description
        company {
            id
            name
            description
        }
    }
`;

export const jobByIdQuery = gql`
    query GetJob($id:ID!){
            job(id:$id){
                ...JobDetail
            }
    }
    ${jobDetailFragment}`

export const getCompanyByIdQuery = gql`
    query GetCompany($id:ID!){
        company(id:$id){
            id
            name
            description
            jobs{
                id
                title
                date
                description
            }
        }
    }`
export const getJobListQuery = gql`
    query jobList($limit:Int, $offset:Int){
        jobs(limit:$limit, offset:$offset){
            totalCount
            items{
                ...JobDetail
            }
        }
    }
    ${jobDetailFragment}
    `
export const createJobMutation = gql`
            mutation CreateJob($input: CreateJobInput!) {
            job: createJob(input: $input) {
                ...JobDetail
            }
        }
        ${jobDetailFragment}
        `

export async function createJob(params) {
    
    const {data} = await apolloClient.mutate({
        createJobMutation,
        variables:{input:params},
        update:(cache,{data})=>{
            cache.writeQuery({
                query:jobByIdQuery,
                variables: {id: data.job.id},
                data
            })
        }
    })
    return data.job
} 
