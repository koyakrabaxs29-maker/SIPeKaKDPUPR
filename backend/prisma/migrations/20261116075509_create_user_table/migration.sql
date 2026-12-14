-- CreateTable
CREATE TABLE "user" (
    "id" SERIAL NOT NULL,
    "nama_lengkap" TEXT NOT NULL,
    "nip" TEXT NOT NULL,
    "jabatan_struktural" TEXT NOT NULL,
    "jabatan_kegiatan" TEXT NOT NULL DEFAULT '-',
    "no_hp" TEXT NOT NULL DEFAULT '-',
    "password" TEXT NOT NULL DEFAULT 'defaultpass123',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pembayaran" (
    "id" SERIAL NOT NULL,
    "kode_bayar" TEXT NOT NULL,
    "nominal" DECIMAL(12,2) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pembayaran_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_nip_key" ON "user"("nip");

-- CreateIndex
CREATE UNIQUE INDEX "pembayaran_kode_bayar_key" ON "pembayaran"("kode_bayar");
