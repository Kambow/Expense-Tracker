const { Command } = require('commander');
const program = new Command();
const fs = require('node:fs');

function escape(value) {
  const str = String(value ?? '');

  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }

  return str;
}

function createID() {
  return new Promise((resolve, reject) => {
    const parser = fs.createReadStream("./output.csv");
  
    let content = '';
    let id = 1;
    parser.on('data', (chunk) => {
      content += chunk.toString();
    });

    parser.on('end', () => {
      const rows = content.split('\n');
      
      if (content.length > 1) {
        const lastID = rows[rows.length - 1].split(',')[0];
        id = parseInt(lastID) + 1;
      }

      resolve(id);

    });
    });
  
}

async function convertToCSV(description, amount) {

  const row =  [await createID(), escape(description), escape(amount)];
  fs.appendFileSync('output.csv', '\n' + row);
}

function readCSV() {
  const parser = fs.createReadStream("./output.csv");

  let content = '';
  parser.on('data', (chunk) => {
    content += chunk.toString();
  });

  parser.on('end', () => {
    const rows = content.split('\n');
    let final = '';
    console.log("ID   Description    Amount");
    for(let i = 0; i < rows.length; i++) {
      const str = rows[i].split(',');
      console.log(`${str[0].padEnd(5)}${str[1].padEnd(15)}$${str[2]}`);
    }

  });
  
}

function sum() {
  const parser = fs.createReadStream("./output.csv");

  let content = '';
  parser.on('data', (chunk) => {
    content += chunk.toString();
  });

  parser.on('end', () => {
    const rows = content.split('\n');
    let sum = 0;
    for(let i = 0; i < rows.length; i++) {
      sum += parseInt(rows[i].split(',')[2]);
    }

    console.log('$' + sum);
  });
}

program.command('add')
  .option('-d, --description <string>', 'Description of payment')
  .option('-a, --amount <number>', 'Amount of money spent', parseInt)
  .action(({ amount, description }) => {
    convertToCSV(description, amount);
    
  });

program.command('list')
  .action(() => {
    readCSV();
  });

program.command('summary')
  .action(() => {
    sum();
  });

program.parse();