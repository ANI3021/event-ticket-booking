// Vercel runs this file as a function; vercel.json sends every /api/* request here.
// The API starts once per warm instance and is reused by the requests that follow.
let ready;

export default async function handler(req, res) {
  ready ??= import('../apps/api/dist/serverless.js')
    .then(({ createHandler }) => createHandler())
    .catch((error) => {
      ready = undefined; // let the next request try again
      throw error;
    });
  const handle = await ready;
  return handle(req, res);
}
