import { OUT_DIR } from '../paths.ts';
import { createDictionaryServer } from '../server.ts';

const port = Number(process.env.PORT ?? '8787');
createDictionaryServer(OUT_DIR).listen(port, () => {
  console.log(`serving ${OUT_DIR} on http://localhost:${port}/api/v2/entries/en/hello`);
});
