# Use Node.js Alpine
FROM node:18-alpine

# Set working directory inside the container
WORKDIR /app

# Copy package.json and install dependencies
COPY package.json package-lock.json ./
RUN npm install

# Copy the entire client source code
COPY . .

# Expose the Webpack Dev Server port
EXPOSE 8080

# Start Webpack Dev Server
CMD ["npm", "start"]
