# syntax=docker/dockerfile:1.4

# Use Alpine-based Node.js for smaller image size
FROM --platform=$BUILDPLATFORM node:14.4.0-alpine AS development

# Set working directory
WORKDIR /project

# Copy package.json and yarn.lock first (better caching)
COPY package.json yarn.lock ./

# Install dependencies
RUN yarn install --frozen-lockfile

# Copy the rest of the source files
COPY . .

# Install Vue CLI globally
RUN yarn global add @vue/cli

# Remove unnecessary files to optimize image size
RUN rm -rf /var/cache/apk/* /tmp/* /root/.cache /root/.npm

# Set environment variables
ENV HOST=0.0.0.0

# Default command for development
CMD ["yarn", "run", "serve"]

# --- Stage 2: Development Environment ---
FROM development as dev-envs

# Install necessary packages
RUN apk add --no-cache git

# Create a non-root user
RUN addgroup -S docker && adduser -S --shell /bin/bash --ingroup docker vscode

# Install Docker tools (CLI, Buildx, Compose)
COPY --from=gloursdocker/docker / /

# Verify and clean up
RUN yarn cache clean

# Final command
CMD ["yarn", "run", "serve"]
