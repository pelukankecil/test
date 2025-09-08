# Gunakan image Node.js official
FROM node:18

# Set working directory di dalam container
WORKDIR /app

# Copy package.json dan package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy seluruh kode ke dalam container
COPY . .

# Expose port yang digunakan oleh aplikasi
EXPOSE 3000

# Jalankan migrasi terlebih dahulu, lalu jalankan aplikasi
CMD ["sh", "-c", "node migrate.js && npm start"]

