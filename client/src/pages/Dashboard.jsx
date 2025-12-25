import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Play, Loader, ShieldCheck, ShieldAlert } from 'lucide-react';

const Dashboard = () => {
    const [videos, setVideos] = useState([]);
    const { user } = useAuth();
    const socket = useSocket();

    useEffect(() => {
        fetchVideos();
    }, []);

    useEffect(() => {
        if (!socket) return;

        socket.on('video_progress', ({ videoId, progress, status }) => {
            setVideos(prevVideos => prevVideos.map(video => {
                if (video._id === videoId) {
                    return { ...video, processingProgress: progress, status: status || video.status };
                }
                return video;
            }));
        });

        return () => {
            socket.off('video_progress');
        };
    }, [socket]);

    const fetchVideos = async () => {
        try {
            const token = user.token; 
            // Better to use axios interceptor, but manual for now
            const config = {
                headers: { Authorization: `Bearer ${token}` }
            };
            const res = await axios.get('http://localhost:5000/api/videos', config);
            setVideos(res.data);
        } catch (error) {
            console.error('Error fetching videos:', error);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'processing': return <Loader className="w-5 h-5 animate-spin text-blue-500" />;
            case 'safe': return <ShieldCheck className="w-5 h-5 text-green-500" />;
            case 'flagged': return <ShieldAlert className="w-5 h-5 text-red-500" />;
            default: return null;
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Video Library</h1>
                <div className="text-sm text-gray-500">
                    {videos.length} Videos
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {videos.map((video) => (
                    <div key={video._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                        <div className="aspect-video bg-gray-100 flex items-center justify-center relative group">
                            {video.status === 'safe' ? (
                                <Link to={`/watch/${video._id}`} className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-all">
                                    <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-110 transition-all">
                                        <Play className="w-5 h-5 text-blue-600 ml-1" />
                                    </div>
                                </Link>
                            ) : (
                                <div className="text-gray-400 flex flex-col items-center">
                                    {getStatusIcon(video.status)}
                                    <span className="text-xs mt-2 uppercase font-medium tracking-wider">{video.status}</span>
                                </div>
                            )}
                        </div>
                        
                        <div className="p-4">
                            <h3 className="font-semibold text-gray-900 truncate" title={video.title}>{video.title}</h3>
                            
                            <div className="mt-3 flex items-center justify-between text-sm">
                                <div className="flex items-center space-x-2">
                                    {getStatusIcon(video.status)}
                                    <span className={`capitalize ${
                                        video.status === 'safe' ? 'text-green-600' : 
                                        video.status === 'flagged' ? 'text-red-600' : 'text-blue-600'
                                    }`}>
                                        {video.status}
                                    </span>
                                </div>
                                <span className="text-gray-500 text-xs">
                                    {(video.size / (1024 * 1024)).toFixed(1)} MB
                                </span>
                            </div>

                            {video.status === 'processing' && (
                                <div className="mt-3">
                                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                                        <div 
                                            className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
                                            style={{ width: `${video.processingProgress}%` }}
                                        />
                                    </div>
                                    <div className="text-right text-xs text-gray-500 mt-1">
                                        {video.processingProgress}%
                                    </div>
                                </div>
                            )}
                            
                            {video.uploader && (
                                <div className="mt-3 pt-3 border-t border-gray-50 flex justify-between items-center text-xs text-gray-500">
                                    <span>By {video.uploader.username}</span>
                                    <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {videos.length === 0 && (
                <div className="text-center py-20 text-gray-500">
                    No videos found. Upload one to get started!
                </div>
            )}
        </div>
    );
};

export default Dashboard;
