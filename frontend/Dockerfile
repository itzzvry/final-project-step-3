FROM node:20

WORKDIR /app

COPY package*.json ./
RUN npm install

# В dev режиме код будет приходить через volume
EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]
