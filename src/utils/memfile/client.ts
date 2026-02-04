import { MemfileAuthClient } from 'memfile-cloud-sdk';

const memfile = new MemfileAuthClient({
  apiKey: process.env.MEMFILE_API_KEY,
  projectId: process.env.MEMFILE_PROJECT_ID,
  endpoint: process.env.MEMFILE_ENDPOINT || 'https://api.memfile.cloud/v1'
});

export default memfile;
