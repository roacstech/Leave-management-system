FROM node:22-alpine

# Install OpenSSL required by Prisma
RUN apk add --no-cache openssl

WORKDIR /app

# Copy package manifests first for better Docker layer caching
COPY package.json package-lock.json ./

# Install dependencies (matching nixpacks.toml)
RUN npm install --ignore-scripts

# Copy application source
COPY . .

# Generate Prisma Client (fallback URL prevents build failure if DATABASE_URL isn't set at build time)
RUN DATABASE_URL="${DATABASE_URL:-mysql://root:password@localhost:3306/LMS}" npx prisma generate

# Build Next.js application
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx next build

# Expose application port
EXPOSE 3000
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

CMD ["npx", "next", "start", "-H", "0.0.0.0", "-p", "3000"]
