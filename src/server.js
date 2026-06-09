const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('─────────────────────────────────────────');
  console.log(`🚀 Posts API rodando em http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log('─────────────────────────────────────────');
});
