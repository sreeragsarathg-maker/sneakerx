const fs = require('fs');
const path = require('path');
const jsonServer = require('json-server');

const PORT = Number(process.env.PORT || 3001);
const PRODUCTS_FILE = path.join(__dirname, 'products.json');
const DB_FILE = path.join(__dirname, 'db.json');

const server = jsonServer.create();
const middlewares = jsonServer.defaults();

const catalogRouter = jsonServer.router(PRODUCTS_FILE);
const appRouter = jsonServer.router(DB_FILE);

const mtimes = new Map([
  [PRODUCTS_FILE, fs.statSync(PRODUCTS_FILE).mtimeMs],
  [DB_FILE, fs.statSync(DB_FILE).mtimeMs],
]);

function syncFromDiskIfChanged(filePath, router) {
  try {
    const currentMtime = fs.statSync(filePath).mtimeMs;
    if (currentMtime !== mtimes.get(filePath)) {
      router.db.read();
      mtimes.set(filePath, currentMtime);
    }
  } catch {
    // Ignore transient file read errors while an editor saves
  }
}

function recordWriteMtime(filePath, res) {
  res.on('finish', () => {
    try {
      mtimes.set(filePath, fs.statSync(filePath).mtimeMs);
    } catch {
      // Ignore stat error
    }
  });
}

function isCatalogRoute(reqPath) {
  return (
    reqPath === '/products' ||
    reqPath.startsWith('/products/') ||
    reqPath === '/categories' ||
    reqPath.startsWith('/categories/')
  );
}

server.use(middlewares);

server.use((req, res, next) => {
  if (isCatalogRoute(req.path)) {
    syncFromDiskIfChanged(PRODUCTS_FILE, catalogRouter);
    recordWriteMtime(PRODUCTS_FILE, res);
    return catalogRouter(req, res, next);
  }
  syncFromDiskIfChanged(DB_FILE, appRouter);
  recordWriteMtime(DB_FILE, res);
  return appRouter(req, res, next);
});

server.listen(PORT, () => {
  console.log(`SNEAKERX JSON Server running at http://localhost:${PORT}`);
  console.log(`  User & Admin DB : ${DB_FILE}`);
  console.log(`  Catalog DB      : ${PRODUCTS_FILE}`);
});
