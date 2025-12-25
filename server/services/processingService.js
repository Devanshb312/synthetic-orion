const Video = require('../models/Video');

const analyzeVideo = async (videoId, io) => {
    console.log(`Starting analysis for video ${videoId}`);

    const simulateProgress = async (progress) => {
        return new Promise(resolve => {
            setTimeout(async () => {
                await Video.findByIdAndUpdate(videoId, { processingProgress: progress });
                // Emit event to specific room or globally? 
                // For simplicity, emit globally or to a user room if we tracked it.
                // We'll emit 'video_progress' with payload.
                io.emit('video_progress', { videoId, progress });
                resolve();
            }, 2000); // 2 second delay per step
        });
    };

    try {
        await simulateProgress(25);
        await simulateProgress(50);
        await simulateProgress(75);
        
        // Finalize
        const isSafe = Math.random() > 0.2; // 80% safe
        const status = isSafe ? 'safe' : 'flagged';
        
        await Video.findByIdAndUpdate(videoId, { 
            status, 
            processingProgress: 100 
        });
        
        io.emit('video_progress', { videoId, progress: 100, status });
        console.log(`Analysis complete for ${videoId}: ${status}`);

    } catch (error) {
        console.error('Processing error:', error);
    }
};

module.exports = { analyzeVideo };
