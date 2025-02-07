import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { nanoid } from 'nanoid';
import ffmpeg from 'fluent-ffmpeg';
import { ServerToClientEvents, ClientToServerEvents, InterServerEvents, SocketData } from './socketEvents';
import cors from 'cors'; 

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>(server, {
  cors: {
    origin: 'http://localhost:8080',
    methods: ['GET', 'POST'],
  },
});

const PORT = 3002;


app.use(cors({
  origin: 'http://localhost:8080', 
  methods: ['GET', 'POST'],
  credentials: true,
}));


app.use('/videos', express.static(path.join(__dirname, '..', '..', 'videos')));

// Set up Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '..', '..', 'videos');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname); // Keep the original file name
  },
});

const upload = multer({ 
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['video/quicktime']; // Allow .mov files
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only .mov files are allowed.'));
    }
  },
});

// Define the /upload route
app.post('/upload', upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }
  
  res.status(200).json({ fileName: req.file.filename });
});

// Handle Socket.io connections
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('convert', async (fileName: string) => {
    try {
      const inputPath = path.join(__dirname, '..', '..', 'videos', fileName);
      const outputFileName = `${nanoid()}.mp4`;
      const outputPath = path.join(__dirname, '..', '..', 'videos', outputFileName);

      // Ensure input file exists
      if (!fs.existsSync(inputPath)) {
        socket.emit('video', 'Input file does not exist.');
        return;
      }

      // Convert .mov to .mp4 using ffmpeg
      ffmpeg(inputPath)
        .output(outputPath)
        .on('end', () => {
          const fileUrl = `http://localhost:${PORT}/videos/${outputFileName}`;
          socket.emit('video', fileUrl);
          console.log(`Conversion complete: ${outputFileName}`);
        })
        .on('error', (err: Error) => {
          console.error('Error during conversion:', err.message);
          socket.emit('video', 'Conversion failed.');
        })
        .run();
    } catch (error) {
      console.error('Error handling convert event:', error);
      socket.emit('video', 'An error occurred during conversion.');
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Start the server
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});