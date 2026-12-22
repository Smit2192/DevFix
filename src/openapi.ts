import { z } from 'zod'
import { entrySchema, categories } from './registry.ts'

const json = (schema: object) => ({ content: { 'application/json': { schema } } })
const ref = (name: string) => ({ $ref: '#/components/schemas/' + name })
const error = (description: string) => ({ description, ...json(ref('Error')) })
const ok = (description: string, schema: object) => ({ description, ...json(schema) })
const parameter = (name: string, schema: object, location = 'query') => ({ name, in: location, required: location === 'path', schema })
export const openapi = {
  openapi: '3.1.0',
  info: { title: 'DevFix API', version: '0.1.0', description: 'Source-reviewed developer error registry. Entries are guidance, not tested reproductions. No API key required.' },
  servers: [{ url: '/' }],
  paths: {
    '/v1/errors': { get: { summary: 'Search and list errors', parameters: [
      parameter('q', { type: 'string', maxLength: 160 }), parameter('framework', { type: 'string' }),
      parameter('category', { type: 'string', enum: categories }), parameter('page', { type: 'integer', minimum: 1, maximum: 999999, default: 1 }),
      parameter('limit', { type: 'integer', minimum: 1, maximum: 50, default: 20 }),
    ], responses: { '200': ok('Search results', { type: 'object', required: ['data', 'meta'], properties: { data: { type: 'array', items: ref('Entry') }, meta: { type: 'object', required: ['total', 'page', 'limit', 'pages'], properties: Object.fromEntries(['total','page','limit','pages'].map(k => [k, { type: 'integer' }])) } } }), '400': error('Invalid query') } } },
    '/v1/errors/{framework}/{code}': { get: { summary: 'Get an error by framework and code', parameters: [parameter('framework', { type: 'string' }, 'path'), parameter('code', { type: 'string' }, 'path')], responses: { '200': ok('Error entry', { type: 'object', required: ['data'], properties: { data: ref('Entry') } }), '404': error('Not found') } } },
    '/v1/frameworks': { get: { summary: 'List frameworks and entry counts', responses: { '200': ok('Frameworks', { type: 'object', required: ['data'], properties: { data: { type: 'array', items: { type: 'object', required: ['framework','count'], properties: { framework: {type:'string'}, count: {type:'integer'} } } } } }) } } },
    '/health': { get: { summary: 'Health check', responses: { '200': ok('Ready', { type: 'object', required: ['status','entries'], properties: {status:{const:'ok'},entries:{type:'integer'}} }) } } },
  },
  components: { schemas: { Entry: z.toJSONSchema(entrySchema), Error: { type:'object', required:['error'], properties:{ error:{type:'object', required:['code','message'], properties:{code:{type:'string'},message:{type:'string'}}} } } } },
}
