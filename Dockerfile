# Use Node.js with Alpine
FROM node:18-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and install dependencies
COPY server/package.json server/package-lock.json ./
RUN npm install

RUN echo "http://dl-cdn.alpinelinux.org/alpine/edge/community" >> /etc/apk/repositories && \
    apk add --no-cache ffmpeg


# Copy the entire server source code (including src/ folder)
COPY server /app/server

# Set working directory inside the server
WORKDIR /app/server

# Enable Alpine Community Repository & Install ffmpeg


# Expose port for Socket.io server
EXPOSE 3002

# Start the server using npx ts-node
CMD ["npx", "ts-node", "src/index.ts"]
