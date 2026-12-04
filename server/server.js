import cors from 'cors';
import express from 'express';
import { authMiddleware, handleLogin } from './auth.js';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express4';
import {readFile} from "node:fs/promises"
import { resolvers } from './resolvers.js';
import { getUser } from './db/users.js';
import { createCompanyLoader } from './db/companies.js';
const PORT = 9000;

const app = express();
app.use(cors(), express.json(), authMiddleware);

app.post('/login', handleLogin);


const typeDefs = await readFile('./schema.graphql','utf8')
const apolloServer = new ApolloServer({typeDefs,resolvers})
await apolloServer.start();

async function getContext({req}){
  const companyLoader = createCompanyLoader()
  const context = {companyLoader}
  if(req.auth){
    const user =await getUser(req.auth.sub)
    context.user = user;
  }
  return context
}

app.use("/graphql",expressMiddleware(apolloServer,{context:getContext}))

app.listen({ port: PORT }, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`graphQl server running on localhost:${PORT}/graphql`)
});
