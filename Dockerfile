FROM node:20-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy package manifests
COPY package*.json ./

# Install production dependencies
RUN npm install --only=production

# Copy application source code
COPY . .

# Expose the application port (Cloud Run sets PORT automatically, which server.js reads)
EXPOSE 3000

# Start the application
CMD [ "npm", "start" ]
