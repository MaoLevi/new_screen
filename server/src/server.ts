import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { ApolloServer } from '@apollo/server'
import { expressMiddleware } from '@as-integrations/express5'
import { Sequelize } from 'sequelize'

const app = express()
app.use(cors())
app.use(express.json())

const typeDefs = `#graphql
  enum EnvironmentName { EXERCISE SOFTWARE }
  enum SystemKind { PROVIDER CONSUMER MIXED }
  enum FlowStatus { FLOWING FAILED IDLE UNKNOWN }
  type Interface { id: ID!, name: String!, ipAddress: String!, port: Int!, protocol: String!, flowStatus: FlowStatus! }
  type System { id: ID!, name: String!, kind: SystemKind!, environment: EnvironmentName!, ipAddress: String!, interfaces: [Interface!]! }
  type Query { getSystems: [System!]!, getInterfaces(systemId: ID): [Interface!]! }
`

const resolvers = {
  Query: {
    getSystems: () => [],
    getInterfaces: (_: unknown, args: { systemId?: string }) => args.systemId ? [] : [],
  },
}

async function start() {
  if (process.env.DATABASE_URL) {
    const sequelize = new Sequelize(process.env.DATABASE_URL, { dialect: 'postgres', logging: false })
    await sequelize.authenticate()
  }

  const server = new ApolloServer({ typeDefs, resolvers })
  await server.start()
  app.use('/graphql', expressMiddleware(server))

  const port = Number(process.env.PORT || 4000)
  app.listen(port, () => console.log(`GraphQL server listening on http://127.0.0.1:${port}/graphql`))
}

void start().catch((error) => {
  console.error('Unable to start GraphQL server:', error)
  process.exit(1)
})
