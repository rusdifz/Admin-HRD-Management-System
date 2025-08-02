# Gunakan image node yang sesuai (node:18 atau node:20)
FROM node:20

# Atur working directory
WORKDIR /usr/src/app

# Memperbaiki zona waktu ke Asia/Jakarta
#RUN ln -fs /usr/share/zoneinfo/Asia/Jakarta /etc/localtime && \
#    dpkg-reconfigure --frontend noninteractive tzdata

# Update dan install dependencies seperti openssl
RUN apt-get update && apt-get install -y openssl 

# Install wget dan paket OpenSSL 1.1.x (secara manual)
RUN apt-get update && apt-get install -y wget 
RUN wget https://security.debian.org/debian-security/pool/updates/main/o/openssl/libssl1.1_1.1.1w-0+deb11u2_amd64.deb
RUN dpkg -i libssl1.1_1.1.1w-0+deb11u2_amd64.deb
RUN apt-get install -f
RUN wget http://security.debian.org/debian-security/pool/updates/main/o/openssl/openssl_1.1.1w-0+deb11u2_amd64.deb
RUN dpkg -i openssl_1.1.1w-0+deb11u2_amd64.deb
RUN apt-get install -f

# Install Chromium dan dependensinya
RUN apt-get update && apt-get install -y \
    chromium \
    chromium-common \
    libnss3 \
    libatk-bridge2.0-0 \
    libxcomposite1 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    fonts-liberation \
    xdg-utils
    
# Salin file package.json dan package-lock.json untuk instalasi dependensi
COPY package*.json ./

# Install dependensi proyek, termasuk Prisma
RUN npm install

# Install Prisma CLI hanya untuk keperluan development
RUN npm install prisma --save-dev

# Salin semua file proyek ke container
COPY . .

# Atur variabel lingkungan untuk Prisma
ENV PRISMA_GENERATE=true

# Jalankan perintah prisma generate agar client siap dipakai
RUN npx prisma generate

# Migrasi database (pastikan file .env sudah disalin ke dalam container)
#RUN npx prisma migrate deploy

# Ekspose port yang digunakan oleh aplikasi
EXPOSE 8080

# Command untuk menjalankan aplikasi test
CMD [ "npm", "start" ]
