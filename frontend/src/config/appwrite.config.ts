import { Client, Account, Databases, Storage, Avatars, Functions, Locale } from 'appwrite';

export const appwriteConfig = {
  endpoint: process.env.NEXT_PUBLIC_APPWRITE_URL!,
  projectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!,
  key: process.env.NEXT_PUBLIC_APPWRITE_KEY!,
};

// Database and Collection IDs
export const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID ?? 'appshipment_db';
export const LEADS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_LEADS_COLLECTION_ID ?? 'leads';
export const TRACKING_COLLECTION_ID =
  process.env.NEXT_PUBLIC_APPWRITE_TRACKING_COLLECTION_ID ?? 'shipment_tracking';
export const USER_NOTIFICATIONS_COLLECTION_ID = 'user_notifications';

export const client = new Client();
client.setEndpoint(appwriteConfig.endpoint);
client.setProject(appwriteConfig.projectId);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

export const avatars = new Avatars(client);
export const functions = new Functions(client);
export const locale = new Locale(client);
