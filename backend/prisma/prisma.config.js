/**
 * SIPeKaK SDA DPUPR Karimun - Prisma 7 Configuration
 * Developer ID: Oultra29
 */

const { defineConfig } = require('@prisma/config');
require('dotenv').config();

module.exports = defineConfig({
  datasource: {
    url: process.env.DATABASE_URL,
  },
});