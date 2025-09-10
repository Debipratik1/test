const fs = require('fs');

const env = process.argv[2];

const root = process.cwd();

if (!env || env === 'dev' || env === 'development') {
  fs.copyFile(`${root}/env/.env.development`, `${root}/.env`, (err) => {
    if (err) throw err;
    // eslint-disable-next-line no-console
  });
  return;
}

if (env === 'production' || env === 'prod') {
  fs.copyFile(`${root}/env/.env.production`, `${root}/.env`, (err) => {
    if (err) throw err;
    // eslint-disable-next-line no-console
  });
  return;
}

console.error(`${env}: Invalid env. Please provide valid env.`);
