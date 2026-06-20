import { useState } from 'react';
import api from '../services/api';

export function useIPFS() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const uploadImages = async (files) => {
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('images', files[i]);
      }

      const response = await api.post('/products/upload-images', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setUploading(false);
      return response.data.images; // Array of { ipfsHash, filename } (matches backend: images: hashes)
    } catch (err) {
      setUploading(false);
      const errMsg = err.message;
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  return { uploadImages, uploading, error };
}
