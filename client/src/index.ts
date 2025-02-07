import { io, Socket } from 'socket.io-client';
import axios from 'axios';

const socket: Socket = io('http://localhost:3002');

const convertBtn = document.getElementById('convertBtn') as HTMLButtonElement;
const videoInput = document.getElementById('videoInput') as HTMLInputElement;
const resultDiv = document.getElementById('result') as HTMLDivElement;

convertBtn.addEventListener('click', async () => {
  if (videoInput.files && videoInput.files[0]) {
    const file = videoInput.files[0];
    const formData = new FormData();
    formData.append('video', file);

    try {
      // Upload the file to the server
      const response = await axios.post('http://localhost:3002/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const fileName = response.data.fileName;

      // Emit the convert event with the uploaded file name
      socket.emit('convert', fileName);
    } catch (error) {
      console.error('File upload failed:', error);
      resultDiv.innerHTML = '<p>File upload failed.</p>';
    }
  } else {
    alert('Please select a .mov video file to convert.');
  }
});

socket.on('video', (fileUrl: string) => {
  if (fileUrl.startsWith('http')) {
    const videoLink = document.createElement('a');
    videoLink.href = fileUrl;
    videoLink.textContent = 'Download Converted Video';
    videoLink.target = '_blank';
    resultDiv.innerHTML = '';
    resultDiv.appendChild(videoLink);

    const videoElement = document.createElement('video');
    videoElement.src = fileUrl;
    videoElement.controls = true;
    videoElement.width = 600;
    resultDiv.appendChild(videoElement);
  } else {
    resultDiv.innerHTML = `<p>${fileUrl}</p>`;
  }
}); 