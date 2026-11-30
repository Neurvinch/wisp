FROM node:22-alpine
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY next.config.mjs ./
COPY app/ app/
COPY public/ public/
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
