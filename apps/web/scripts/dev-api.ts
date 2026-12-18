import { loadEnv, type Connect, type Plugin } from 'vite';

type Handler = (request: Request) => Promise<Response>;

async function toRequest(req: Connect.IncomingMessage): Promise<Request> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
  }
  return new Request(`http://${req.headers.host ?? 'localhost'}${req.originalUrl ?? '/'}`, {
    method: 'POST',
    headers,
    body: Buffer.concat(chunks)
  });
}

/** Runs api/contact.ts under `npm run dev`, where there's no Vercel to serve functions. */
export function devApiPlugin(): Plugin {
  return {
    name: 'skyhood-dev-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.envDir || server.config.root, [
        'RESEND_',
        'CONTACT_'
      ]);
      for (const [key, value] of Object.entries(env)) process.env[key] ??= value;

      server.middlewares.use('/api/contact', (req, res, next) => {
        if (req.method !== 'POST') {
          res.writeHead(405).end();
          return;
        }
        const handle = async () => {
          const { POST } = (await server.ssrLoadModule('/api/contact.ts')) as { POST: Handler };
          const response = await POST(await toRequest(req));
          res.writeHead(response.status, Object.fromEntries(response.headers));
          res.end(await response.text());
        };
        handle().catch(next);
      });
    }
  };
}
