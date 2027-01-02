import { createInterface } from 'node:readline';
import { PrismaClient } from '@prisma/client';
import { createAdminUser, normalizeEmail } from './admin-user';

function prompt(question: string, hidden = false): Promise<string> {
  const terminal = Boolean(process.stdin.isTTY && process.stdout.isTTY);
  if (hidden && !terminal) throw new Error('A senha exige um terminal interativo.');
  if (hidden) {
    return new Promise((resolve, reject) => {
      process.stdout.write(question);
      process.stdin.setRawMode(true);
      process.stdin.resume();
      let value = '';
      const onData = (chunk: Buffer) => {
        for (const char of chunk.toString()) {
          if (char === '\r' || char === '\n') {
            process.stdin.off('data', onData);
            process.stdin.setRawMode(false);
            process.stdout.write('\n');
            resolve(value);
          } else if (char === '\u0003') {
            process.stdin.off('data', onData);
            process.stdin.setRawMode(false);
            reject(new Error('Interrompido.'));
          } else if (char === '\u007f') value = value.slice(0, -1);
          else value += char;
        }
      };
      process.stdin.on('data', onData);
    });
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal });
  return new Promise((resolve, reject) => {
    rl.question(question, (answer) => { rl.close(); resolve(answer); });
  });
}

async function main(): Promise<void> {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL precisa estar provisionada no ambiente.');
  if (process.argv.length > 3) throw new Error('Use no máximo um argumento de email; a senha nunca pode ser argumento.');
  const email = normalizeEmail(process.argv[2] ?? await prompt('Email: '));
  const password = await prompt('Senha: ', true);
  const prisma = new PrismaClient();
  try {
    await createAdminUser(prisma.user, email, password);
    console.log(`Conta criada para ${email}.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(() => {
  console.error('Provisionamento falhou. Verifique os dados e a conexão; nenhum segredo foi exibido.');
  process.exitCode = 1;
});
