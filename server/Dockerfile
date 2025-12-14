FROM node:20-alpine AS base

RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

COPY package*.json ./

FROM base AS development
ARG DATABASE_URL
ENV DATABASE_URL=$DATABASE_URL
COPY . .
EXPOSE 3000
CMD ["sh", "-c", "npm install && npx prisma generate && npm run start:dev"]

FROM base AS builder
ARG DATABASE_URL
ENV DATABASE_URL=$DATABASE_URL
RUN npm ci
COPY . .
RUN npm run prisma:generate
RUN npm run build

FROM node:20-alpine AS production
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app
COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
