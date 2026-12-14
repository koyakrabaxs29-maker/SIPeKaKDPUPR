/**
 * PM2 Production Configuration - SIPeKaK Bidang SDA DPUPR Kabupaten Karimun
 * Developer ID: Oultra29
 */
module.exports = {
  apps: [
    {
      name: 'sipekak-api-oultra29',
      cwd: './backend',
      script: 'server.js',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env_production: {
        NODE_ENV: 'production',
        HOST: '127.0.0.1',
        PORT: 5001,
      },
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: '../logs/sipekak-error.log',
      out_file: '../logs/sipekak-audit.log',
      merge_logs: true,
    },
  ],
};
