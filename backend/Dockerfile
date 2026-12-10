FROM node:22-alpine

WORKDIR /backend

RUN apk add --no-cache ffmpeg

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]