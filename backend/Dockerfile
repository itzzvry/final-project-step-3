FROM node:20

WORKDIR /app

COPY package*.json ./
RUN npm install --build-from-source sqlite3
RUN npm install -g nodemon

# Код придёт через volume
EXPOSE 3000

CMD ["nodemon", "index.js"]

