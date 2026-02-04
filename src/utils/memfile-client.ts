import { MemfileClient } from 'memfile-cloud-sdk';

// Initialize Memfile Cloud client with environment variables
const memfile = new MemfileClient({
  apiKey: import.meta.env.VITE_MEMFILE_API_KEY,
  projectId: import.meta.env.VITE_MEMFILE_PROJECT_ID,
  region: import.meta.env.VITE_MEMFILE_REGION || 'us-east-1'
});

// Wrapper functions for database operations
export const memfile = {
  // Execute raw SQL query
  executeSQL: async (query: string) => {
    return memfile.database.execute(query);
  },

  // Query data from table
  query: async (sql: string) => {
    const result = await memfile.database.query(sql);
    return result.rows;
  },

  // Insert data into table
  insert: async (table: string, data: any[]) => {
    return memfile.database.insert(table, data);
  },

  // Storage operations
  listBuckets: async () => {
    return memfile.storage.listBuckets();
  },

  createBucket: async (name: string, options: { public: boolean }) => {
    return memfile.storage.createBucket(name, {
      accessControl: options.public ? 'public-read' : 'private'
    });
  }
};

export default memfile;