FROM node:20-alpine

WORKDIR /app

# install dependencies first for better caching
COPY package*.json ./
RUN npm install

# copy the rest of the source
COPY . .

EXPOSE 3000

# Run Next.js in dev mode (hot reload)
CMD ["npm", "run", "dev"]