# Use an official Node runtime as a parent image
FROM node:23-slim

# Install pnpm globally
RUN npm install -g pnpm@10.10.0

# Set the working directory inside the container
WORKDIR /srv/frontend

# Copy dependency files first to leverage Docker cache
COPY package.json pnpm-lock.yaml ./

RUN pnpm install

# Expose the port the dev server runs on
EXPOSE 80

# Run the development server
CMD ["pnpm", "run", "dev"]