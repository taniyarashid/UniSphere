
const bcrypt = require('bcryptjs')
const readline = require('readline')

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

rl.question('Enter a password for the MU admin account: ', async (password) => {
  if (password.length < 6) {
    console.log('Password must be at least 6 characters.')
  } else {
    const hash = await bcrypt.hash(password, 10)
    console.log('\nPassword hash:\n')
    console.log(hash)
  }

  rl.close()
})
