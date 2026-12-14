// D:\Belajar\SIPeKaK\backend\prisma.config.js
// Developer ID: Oultra29
require('dotenv').config();

module.exports = {
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
};