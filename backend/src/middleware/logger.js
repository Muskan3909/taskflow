function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(JSON.stringify({
      level: res.statusCode >= 400 ? 'error' : 'info',
      method: req.method,
      path: req.path,
      status: res.statusCode,
      ms: Date.now() - start,
      ts: new Date().toISOString(),
    }));
  });
  next();
}

module.exports = logger;
