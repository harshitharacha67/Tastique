// Storage. With MONGODB_URI set, data lives in MongoDB. Without it, in server/db.json (fine on your own computer).
// Every record has an _id. "where" is a plain object of values that must match.
import fs from 'node:fs'
import { MongoClient } from 'mongodb'

const { MONGODB_URI, MONGODB_DB = 'tastique', VERCEL } = process.env

function fileStore() {
  const FILE = 'server/db.json'
  let data = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : {}
  if (Array.isArray(data.orders)) data = upgrade(data)
  const save = () => { fs.writeFileSync(FILE + '.tmp', JSON.stringify(data)); fs.renameSync(FILE + '.tmp', FILE) }
  const table = t => data[t] ||= {}
  const match = (doc, where) => Object.entries(where).every(([k, v]) => doc[k] === v)
  const copy = x => x && structuredClone(x)
  return {
    get: async (t, id) => copy(Object.hasOwn(table(t), id) ? table(t)[id] : null),
    add: async (t, doc) => { if (Object.hasOwn(table(t), doc._id)) return false; table(t)[doc._id] = copy(doc); save(); return true },
    change: async (t, where, set, inc = {}) => {
      const doc = Object.values(table(t)).find(d => match(d, where))
      if (!doc) return null
      Object.assign(doc, copy(set)); for (const k in inc) doc[k] = (doc[k] || 0) + inc[k]
      save(); return copy(doc)
    },
    remove: async (t, id) => { delete table(t)[id]; save() },
    list: async (t, where = {}) => copy(Object.values(table(t)).filter(d => match(d, where))),
  }
}

// Files saved by the first version of the server
function upgrade(old) {
  const byId = (rows, id) => Object.fromEntries(rows.map(x => [x[id], { ...x, _id: x[id] }]))
  return {
    users: Object.fromEntries(Object.entries(old.users).map(([email, u]) => [email, { ...u, _id: email }])),
    tokens: Object.fromEntries(Object.entries(old.tokens).map(([t, email]) => [t, { _id: t, email }])),
    orders: byId(old.orders, 'id'), reviews: byId(old.reviews, 'id'), contacts: byId(old.contacts || [], 'id'),
  }
}

function mongoStore() {
  let ready
  const connect = () => ready ||= (async () => {
    const client = await new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 6000, maxPoolSize: 5 }).connect()
    const db = client.db(MONGODB_DB)
    await Promise.all([db.collection('orders').createIndex({ email: 1 }), db.collection('limits').createIndex({ expires: 1 }, { expireAfterSeconds: 0 })])
    return db
  })().catch(e => { ready = null; throw e }) // try again on the next request
  const table = async t => (await connect()).collection(t)
  return {
    get: async (t, id) => (await table(t)).findOne({ _id: id }),
    add: async (t, doc) => { try { await (await table(t)).insertOne(doc); return true } catch (e) { if (e.code === 11000) return false; throw e } },
    change: async (t, where, set, inc) => (await table(t)).findOneAndUpdate(where, { ...(set && Object.keys(set).length && { $set: set }), ...(inc && { $inc: inc }) }, { returnDocument: 'after' }),
    remove: async (t, id) => { await (await table(t)).deleteOne({ _id: id }) },
    list: async (t, where = {}) => (await table(t)).find(where).toArray(),
  }
}

// Vercel cannot keep files, so there it is MongoDB or nothing
export const dbReady = !!MONGODB_URI || !VERCEL
const missing = async () => { throw Object.assign(Error('Accounts and orders are not switched on yet. Please check back soon.'), { status: 503 }) }
export const db = MONGODB_URI ? mongoStore() : dbReady ? fileStore() : { get: missing, add: missing, change: missing, remove: missing, list: missing }
