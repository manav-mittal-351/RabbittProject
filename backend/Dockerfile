# syntax=docker/dockerfile:1
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
# Create uploads directory
RUN mkdir -p uploads
EXPOSE 5000
CMD ["npm", "start"]
