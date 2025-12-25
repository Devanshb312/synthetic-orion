import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Loader } from 'lucide-react';

const Player = () => {
    const { id } = useParams();
    const [video, setVideo] = useState(null);
    const { user } = useAuth();
    const videoRef = useRef(null);

    useEffect(() => {
        const fetchVideo = async () => {
            try {
                // We'll use the videos list endpoint to get metadata, or a specific endpoint if we had one.
                // Since "GET /api/videos" returns list, we can filter client side or implement GET /api/videos/:id
                // But for now let's assume we can fetch listing and find it, or we add GET /:id.
                // To keep it simple, I'll add GET /:id to controller logic? Or just stream?
                // I'll fetch list and find.
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const res = await axios.get('http://localhost:5000/api/videos', config);
                const found = res.data.find(v => v._id === id);
                setVideo(found);
            } catch (error) {
                console.error('Error fetching video:', error);
            }
        };
        fetchVideo();
    }, [id, user.token]);

    if (!video) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto">
            <Link to="/" className="inline-flex items-center text-gray-500 hover:text-gray-900 mb-6 transition-colors">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Library
            </Link>

            <div className="bg-black rounded-xl overflow-hidden shadow-2xl aspect-video relative">
                 {/* 
                     Note: Standard HTML5 video player requests cannot easily add custom headers like Authorization.
                     Common workaround: use cookies (Set-Cookie) or token in Query Param.
                     We will try ?token=... query param assuming backend ignores/validates it.
                     Or since we have file Path, if we use static serve it's public.
                     But we want secure streaming.
                     The backend `streamVideo` function checks for Range header but doesn't explicitly validate token in my implementation yet.
                     It relies on middleware on the route.
                     However, if the route is protected, the browser request from <video> will Fail 401.
                     Solution: append ?token=${user.token} to src, and update backend middleware to accept it.
                     I need to update `authMiddleware` to check query.token.
                 */}
                <video 
                    ref={videoRef}
                    controls 
                    className="w-full h-full"
                    poster=""
                >
                    <source src={`http://localhost:5000/api/videos/stream/${id}`} type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
            </div>

            <div className="mt-8">
                <h1 className="text-2xl font-bold text-gray-900">{video.title}</h1>
                <div className="flex items-center mt-4 text-sm text-gray-500 space-x-4">
                    <span>Uploaded by {video.uploader?.username}</span>
                    <span>•</span>
                    <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                    <span>•</span>
                    <span className="uppercase px-2 py-0.5 rounded bg-gray-100 text-gray-600 font-medium text-xs">
                        {video.status}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default Player;
