# Use an official Node runtime as a parent image
FROM node:23-slim

# Set the working directory inside the container
WORKDIR /srv/frontend

# Copy dependency files first to leverage Docker cache
COPY package.json package-lock.json ./

RUN npm install

# Expose the port the dev server runs on
EXPOSE 80

# Run the development server
CMD ["npm", "run", "dev"]