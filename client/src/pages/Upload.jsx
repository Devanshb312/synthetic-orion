import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Upload as UploadIcon, FileVideo, CheckCircle, X } from 'lucide-react';

const Upload = () => {
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState('');
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected && selected.type.startsWith('video/')) {
            setFile(selected);
            setTitle(selected.name.split('.')[0]);
            setError(null);
        } else {
            setFile(null);
            setError('Please select a valid video file (mp4, mov, avi)');
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const selected = e.dataTransfer.files[0];
        if (selected && selected.type.startsWith('video/')) {
            setFile(selected);
            setTitle(selected.name.split('.')[0]);
            setError(null);
        } else {
            setError('Please drop a valid video file');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) return;

        const formData = new FormData();
        formData.append('video', file);
        formData.append('title', title);

        setUploading(true);
        setUploadProgress(0);

        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${user.token}`,
                    'Content-Type': 'multipart/form-data'
                },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(percentCompleted);
                }
            };

            await axios.post('http://localhost:5000/api/videos/upload', formData, config);
            
            // Allow a small delay to show 100%
            setTimeout(() => {
                navigate('/');
            }, 1000);
            
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed');
            setUploading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Upload Video</h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                {error && (
                    <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg flex items-center">
                        <X className="w-5 h-5 mr-2" />
                        {error}
                    </div>
                )}

                {!file ? (
                    <div 
                        className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleDrop}
                        onClick={() => document.getElementById('fileInput').click()}
                    >
                        <input 
                            type="file" 
                            id="fileInput" 
                            className="hidden" 
                            accept="video/*" 
                            onChange={handleFileChange} 
                        />
                        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <UploadIcon className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">Click to upload or drag & drop</h3>
                        <p className="text-gray-500 mt-2">MP4, MOV, AVI (Max 500MB)</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="flex items-center p-4 bg-blue-50 rounded-lg border border-blue-100">
                            <div className="p-2 bg-white rounded-lg shadow-sm">
                                <FileVideo className="w-8 h-8 text-blue-600" />
                            </div>
                            <div className="ml-4 flex-1">
                                <p className="font-semibold text-gray-900">{file.name}</p>
                                <p className="text-sm text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                            </div>
                            <button 
                                type="button" 
                                onClick={() => setFile(null)}
                                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Video Title</label>
                            <input 
                                type="text" 
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                required
                            />
                        </div>

                        {uploading ? (
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm font-medium text-gray-700">
                                    <span>Uploading...</span>
                                    <span>{uploadProgress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div 
                                        className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                                        style={{ width: `${uploadProgress}%` }}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="flex gap-4">
                                <button 
                                    type="button" 
                                    onClick={() => setFile(null)}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:shadow-lg transition-all"
                                >
                                    Upload Video
                                </button>
                            </div>
                        )}
                    </form>
                )}
            </div>
        </div>
    );
};

export default Upload;
