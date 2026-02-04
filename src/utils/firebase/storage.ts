import { 
  ref, 
  uploadBytes,
  uploadBytesResumable,
  getDownloadURL, 
  deleteObject,
  listAll,
  UploadResult
} from 'firebase/storage';
import { storage } from '../../firebase/config';

export interface UploadProgress {
  bytesTransferred: number;
  totalBytes: number;
  progress: number;
}

export const storageService = {
  /**
   * 上传用户头像
   */
  uploadAvatar: async (
    userId: string, 
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<string> => {
    try {
      const timestamp = Date.now();
      const fileName = `${timestamp}_${file.name}`;
      const storageRef = ref(storage, `avatars/${userId}/${fileName}`);
      
      if (onProgress) {
        // 使用可恢复上传以跟踪进度
        const uploadTask = uploadBytesResumable(storageRef, file);
        
        return new Promise((resolve, reject) => {
          uploadTask.on(
            'state_changed',
            (snapshot) => {
              const progress = {
                bytesTransferred: snapshot.bytesTransferred,
                totalBytes: snapshot.totalBytes,
                progress: (snapshot.bytesTransferred / snapshot.totalBytes) * 100
              };
              onProgress(progress);
            },
            (error) => {
              console.error('Upload error:', error);
              reject(error);
            },
            async () => {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(downloadURL);
            }
          );
        });
      } else {
        // 简单上传
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        return downloadURL;
      }
    } catch (error) {
      console.error('Error uploading avatar:', error);
      throw error;
    }
  },
  
  /**
   * 上传文件到指定路径
   */
  uploadFile: async (
    path: string,
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<string> => {
    try {
      const storageRef = ref(storage, path);
      
      if (onProgress) {
        const uploadTask = uploadBytesResumable(storageRef, file);
        
        return new Promise((resolve, reject) => {
          uploadTask.on(
            'state_changed',
            (snapshot) => {
              const progress = {
                bytesTransferred: snapshot.bytesTransferred,
                totalBytes: snapshot.totalBytes,
                progress: (snapshot.bytesTransferred / snapshot.totalBytes) * 100
              };
              onProgress(progress);
            },
            (error) => {
              console.error('Upload error:', error);
              reject(error);
            },
            async () => {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(downloadURL);
            }
          );
        });
      } else {
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        return downloadURL;
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  },
  
  /**
   * 删除文件
   */
  deleteFile: async (filePath: string): Promise<void> => {
    try {
      const fileRef = ref(storage, filePath);
      await deleteObject(fileRef);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  },
  
  /**
   * 获取文件下载 URL
   */
  getFileURL: async (filePath: string): Promise<string> => {
    try {
      const fileRef = ref(storage, filePath);
      return await getDownloadURL(fileRef);
    } catch (error) {
      console.error('Error getting file URL:', error);
      throw error;
    }
  },
  
  /**
   * 列出目录中的所有文件
   */
  listFiles: async (path: string): Promise<string[]> => {
    try {
      const listRef = ref(storage, path);
      const result = await listAll(listRef);
      
      const urls = await Promise.all(
        result.items.map(itemRef => getDownloadURL(itemRef))
      );
      
      return urls;
    } catch (error) {
      console.error('Error listing files:', error);
      throw error;
    }
  },
  
  /**
   * 删除用户的所有头像
   */
  deleteAllAvatars: async (userId: string): Promise<void> => {
    try {
      const avatarsRef = ref(storage, `avatars/${userId}`);
      const result = await listAll(avatarsRef);
      
      await Promise.all(
        result.items.map(itemRef => deleteObject(itemRef))
      );
    } catch (error) {
      console.error('Error deleting all avatars:', error);
      throw error;
    }
  }
};
