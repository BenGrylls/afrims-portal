# syntax=docker/dockerfile:1
# ภาพเดียวสำหรับ Next.js (standalone) + Payload CMS — Node 22 LTS
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# หน้าเว็บที่ใช้ฐานข้อมูลเป็น force-dynamic จึงไม่ต้องมี DB ตอน build
RUN npm run build

FROM base AS run
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
# โฟลเดอร์อัปโหลดไฟล์ (ควร mount เป็น volume ถ้าไม่ได้ใช้ S3)
RUN mkdir -p public/media && chown -R node:node /app
USER node
EXPOSE 3000
CMD ["node", "server.js"]
