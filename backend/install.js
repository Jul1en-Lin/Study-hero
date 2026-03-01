const { exec } = require('child_process');

const dependencies = ['express', 'dotenv', '@supabase/supabase-js'];
const devDependencies = ['nodemon'];

const installCommand = `npm install ${dependencies.join(' ')}`;
const installDevCommand = `npm install ${devDependencies.join(' ')} --save-dev`;

exec(installCommand, (err, stdout, stderr) => {
  if (err) {
    console.error(err);
    return;
  }
  console.log(stdout);
  exec(installDevCommand, (err, stdout, stderr) => {
    if (err) {
      console.error(err);
      return;
    }
    console.log(stdout);
  });
});
