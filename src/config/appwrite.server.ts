/** @format */

import {
  Client,
  Account,
  Databases,
  Storage,
  Users,
  Teams,
} from 'node-appwrite';

const endpoint =
  process.env.APPWRITE_ENDPOINT ?? process.env.NEXT_PUBLIC_APPWRITE_URL;
const projectId =
  process.env.APPWRITE_PROJECT_ID ??
  process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const apiKey = process.env.APPWRITE_API_KEY; // server-only key required

if (!endpoint)
  throw new Error('Missing APPWRITE_ENDPOINT or NEXT_PUBLIC_APPWRITE_URL');
if (!projectId)
  throw new Error(
    'Missing APPWRITE_PROJECT_ID or NEXT_PUBLIC_APPWRITE_PROJECT_ID'
  );
if (!apiKey) throw new Error('Missing APPWRITE_API_KEY');

const serverClient = new Client()
  .setEndpoint(endpoint)
  .setProject(projectId)
  .setKey(apiKey);

export const serverAccount = new Account(serverClient);
export const serverDatabases = new Databases(serverClient);
export const serverStorage = new Storage(serverClient);
export const serverUsers = new Users(serverClient);
export const serverTeams = new Teams(serverClient);
