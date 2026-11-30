// Proxy only the public storefront and its display assets. No Studio credentials go upstream.
const storefront = 'http://web:3000';
const allowed = /^\/(?:_next\/static\/(?:chunks\/[\w.~/-]+\.css|media\/[\w.-]+\.(?:woff2?|ttf))|media\/[\w/-]+\.webp|api\/(?:media|font)\/[\da-f-]{36})$/i;
export default {
  id: 'darma-home-preview',
  handler(router) {
    router.get('/', async (req,res) => {
      if (!req.accountability?.user) return res.sendStatus(401);
      try {
        const response = await fetch(storefront, {signal:AbortSignal.timeout(18000)});
        if (!response.ok) return res.sendStatus(502);
        return res.set('Cache-Control','no-store').json({html:await response.text()});
      } catch {return res.sendStatus(502);}
    });
    router.use('/display',async (req,res) => {
      const path=req.path;
      if (req.method !== 'GET' || !allowed.test(path) || path.includes('..')) return res.sendStatus(404);
      try {
        const asset=await fetch(storefront+path,{redirect:'error',signal:AbortSignal.timeout(18000)});
        if (!asset.ok) return res.sendStatus(asset.status);
        res.set('Content-Type',asset.headers.get('content-type') || 'application/octet-stream');
        res.set('Cache-Control',asset.headers.get('cache-control') || 'public,max-age=60');
        return res.send(Buffer.from(await asset.arrayBuffer()));
      } catch {return res.sendStatus(502);}
    });
  }
};
